# Anvilmoot

The Thane, the Badgermaster and the King Badgers. Used by `js/explore_badgers.js`; how to read and edit this file: [README.md](README.md).

## favLine

_a badger's card_

`its-favourite`
Its favourite: {icon} {Fav}{either}.

- ↳ {either} `worked-out-from-what-sets` (worked out from what sets it off)

`not-its-favourite`
Not its favourite: {out}.

`you-dont-know-its-favourite`
You don't know its favourite element yet.

## card

`day-of-trust`
Day {grow_days} of {grow_days2}. {B} {trustWord} (trust {trust}).

`today-fed-watered-mucked-out`
Today: fed {mark}  watered {mark2}  mucked out {mark3}{either} {mark4}  your time {mmss} / {mmss2}{either2}

- ↳ {either} `with-you-its-mother-is` with you (its mother is on the Spine)
- ↳ {either} `its-mother` its mother

`stand-by-its-stall-a`
Stand by its stall a while: your time counts while you're near.

`it-missed-you-it-wants`
It missed you: it wants longer with you today.

`it-is-sick-off-its`
It is sick: off its worms and shivering.

`it-wont-be-led-until`
It won't be led until it trusts you more: stand by it a while, or find the element that settles it.

`her-cubs`
Her cubs: {cubs}.

`courting-a-litter-in-about`
Courting: a litter in about {left} hour{s}.

`its-line-makes`
Its line makes {use}.

## carrying

`you-carry`
You carry {t}.

`your-buckets-are-empty`
Your buckets are empty.

## badgerTalk

`a-grown-bluesmoke-in-a`
A grown Bluesmoke in a war harness, lean and quick, ears always turning. It looks through you at the gate, where the riders come from.

`a-broad-whitesoot-with-a`
A broad Whitesoot with a collar worn shiny by the ore-cart traces. It leans on the fence until the fence complains, and lets you scratch the stripe on its nose.

`one-of-the-cub-stalls`
One of the cub stalls' badgers. It eyes you over the half-door. The Badgermaster decides who handles them: she's by her lodge.

{favLine}

- ▸ `feed` 🪱 Feed
- ▸ `water` 💧 Water
- ▸ `muck-out` 🧹 Muck out
- ▸ `give-a-potion` 🧪 Give a potion ({potions})
- ▸ `cast-a-spell-here` ✨ Cast a spell here
- ▸ `carry-to` 🐾 Carry to…
- ▸ `lead-to` 🐾 Lead to…
- ▸ `leave` Leave

## wildTalk

_a wild cub: calm it on the battlescape (js/game.js, BADGER\_CALM)_

**(loose!)** `has-broken-out-and-is`
{B} has broken out and is tearing up the paddock, hackles up, snapping at anyone who comes near. Calm it before the day is out, or the grooms will net it, and it will trust nobody.

Don't hit it: that only makes it angrier. Its favourite element soothes it, any other a little, and its favourite's opposite sets it off. A skin will take its blows.

{favLine}

- ▸ `calm-it` 🌿 Calm it
- ▸ `leave-it` Leave it

## calmFight

`youre-too-tired-to-cast`
You're too tired to cast, and fists won't calm a badger. Sleep first (the grooms will net it at dawn).

`sinks-down-in-the-straw`
{B} sinks down in the straw, sighing, and lets you scratch its stripe.

`bowls-you-over-and-bolts`
{B} bowls you over and bolts back round the paddock. The grooms help you up.

- ✦ `is-still-loose-try-again` {B} is still loose. Try again before the day is out.

## castMenu

`you-are-too-tired-to`
You are too tired to cast. Sleep first.

`you-dont-know-any-elements`
You don't know any elements to cast yet. The University teaches them.

- ✦ `set-off` {riled} set off!

`you-cast-a-little-magic`
You cast a little {e} magic by stall {stall}.
{lines}

- ▸ `back` Back

`which-element-every-badger-in`
Which element? Every badger in stall {stall} will see it: its favourite settles a badger, and the opposite of its favourite sets it off.

## leadMenu

- ▸ `stall` Stall {i} ({empty})
- ↳ {empty} `empty` empty
- ▸ `back` Back

`where-to-it-has-no`
Where to? It has no mother here: it follows you.

`where-to-a-cub-wants`
Where to? A cub wants its mother.

`where-to-a-boar-and`
Where to? {either}A boar and a sow sharing a stall for a day make a litter.

- ↳ {either} `her-cubs-come-with-her` Her cubs come with her.

## advice

_what she sees: one piece of advice, the most pressing first (she never does the work for you)_

**The Badgermaster** `is-poorly-potion-now-not`
"{sick} is poorly. Potion. Now, not after supper."

**The Badgermaster** `and-dont-settle-together-what`
"{companion} and {b} don't settle together. What calms one riles the other. I'd not cast anything in stall {i} till they're apart."

**The Badgermaster** `is-crying-for-its-mother`
"{apart} is crying for its mother. Cubs stay with their mother. Always."

**The Badgermaster** `the-cubs-want-their-worms`
"The cubs want their worms. Bucket by the worm shed; the beds are full of them."

**The Badgermaster** `get-a-boar-in-with`
"Get a boar in with a sow. A day together and you'll have cubs. Mind, a boar won't be led by a stranger: stand with him a while, or find the element that settles him."

**The Badgermaster** `s-mostly-take-to-mostly`
"{coatOf}s mostly take to {f}. Mostly. {odd} may not have read the book."

**The Badgermaster** `theyre-doing-well-dont-let`
"They're doing well. Don't let it go to your head."

## masterTalk

`the-badgermaster-ambare-ghrain`
The Badgermaster (Ambare Ghrain)

**The Badgermaster (Ambare Ghrain)** `our-herd-wizard-went-down`
{either}

"Our herd-wizard went down to the valley for her knees, and I've cubs to rear and nobody who can tell a badger's favourite element without getting bitten finding out. You've the look of a wizard who'd last a week."

"Four in the cub stalls: two boars, two sows. Pair one of each, see the litter through its first week, and I'll pay for every badger that comes out steady. Feed, water, muck out, keep them with their mother, and spend time with them. Every day. They remember."

- ↳ {either} `back-again-still-a-wizard` "Back again. Still a wizard, I see."
- ↳ {either} `a-grey-haired-dwarf-woman` A grey-haired dwarf woman with a goad in one hand and a bucket of something moving in the other. "Worms. Don't look so sorry for them."
- ▸ `ill-rear-them` 🦡 I'll rear them

**The Badgermaster (Ambare Ghrain)** `good-worms-from-the-beds`
"Good. Worms from the beds by the worm shed, water from the trough, the fork's by the muck heap. The slates on the stalls are yours now."

{stallList}

- ▸ `not-now` Not now

`for-the-badgers-youve-reared`
"For the badgers you've reared." She counts {owed} into your hand. "Don't spend it on worms."

- ▸ `the-stalls` 📋 The stalls
- ▸ `back` Back
- ▸ `sleep-in-the-lodge-loft` 🛏 Sleep in the lodge loft
- ✦ `you-sleep-in-the-loft` You sleep in the loft over the lodge, among the badgers' harness and the smell of worms.
- ▸ `bye` Bye

## inspect

_things on the map: buckets, the stalls' slates, the herd book_

**The Great Gate** `two-stone-dwarves-taller-than`
Two stone dwarves taller than a house lean on their hammers either side of the bronze-bound door, and for you it stands open a crack: enough for a guest, not enough for a cart. The warden on the step nods you through. Beyond, the Thane's hall, and past it the halls that go down a mile, which are still not for you.

- ▸ `fill-a-bucket-with-worms` 🪣 Fill a bucket with worms
- ▸ `fill-a-bucket-with-water` 🪣 Fill a bucket with water
- ▸ `leave` Leave

## hallInspect

`the-holds-grooms-have-stabled`
The hold's grooms have stabled your horse with the badgers. She looks alarmed, but fed.

- ▸ `sleep` 🛏 Sleep{n8_hours}
- ↳ {n8_hours} `8-hours` (8 hours)
- ↳ {n8_hours} `hp` ({hp} → {max} HP)
- ✦ `you-sleep-under-the-mountain` You sleep under the mountain. Somewhere below, all night, a hammer keeps time. You wake at {t}.
- ▸ `leave` Leave
- ▸ `you-have-eaten-today` 🍖 You have eaten today
- ▸ `you-have-had-your-horn` 🍺 You have had your horn today
- ▸ `sit-and-eat` 🍖 Sit and eat
- ▸ `draw-a-horn` 🍺 Draw a horn
- ▸ `you-are-hale` (you are hale)
- ▸ `hp-2` (+{n} HP)
- ✦ `a-dwarf-you-have-never` A dwarf you have never met passes you the bread without being asked, and another the cheese. Nobody talks while they eat. It is very good.
- ✦ `stone-smoke-and-something-like` Stone, smoke, and something like a bell a long way off. A dwarf at the table watches you drink it, and nods.

## tick

- ✦ `the-great-gate-swings-open` The Great Gate swings open. The Thane will receive you in his hall.

## journal

`king-badgers-in-anvilmoots-cub`
King Badgers: {cubs} in Anvilmoot's cub stalls. Feed, water, muck out and sit with them every day.

`king-badgers-pair-a-boar`
King Badgers: pair a boar with a sow in Anvilmoot's cub stalls.

`reared-at-anvilmoot`
Reared at Anvilmoot: {reared}.

## nameLine

_Anvilmoot's good name (docs/badger-design.md, "As built (step 3)"): the Thane, Rubi and the groom_

`anvilmoots-good-name`
Anvilmoot's good name: {tierName} ({either}{standing}).{either2}

## thaneTalk

**The Thane** `the-thane-or-khanvil`
The Thane (Or Khanvil)

**The Thane** `a-wizard-at-my-gate`
"A wizard. At my gate. Say what you came for, and say it short."

**The Thane** `i-hear-the-grooms-had`
"I hear the grooms had to net a cub of yours. A badger remembers. So does Anvilmoot."

**The Thane** `the-hold-is-shut-to`
"The hold is shut to outsiders. Rear a badger or two that the Badgermaster is proud of, and we'll see."

**The Thane** `the-thane-receives-you-from`
The Thane receives you from the Founders' Throne, which is more than he gives most dwarves. "The Badgermaster says your cubs come out steady. Anvilmoot does not forget that." A steward puts a purse of {gold}, and {potions} potions in your hands.

**The Thane** `badger-wizard-he-nods-which`
"Badger-wizard." He nods, which from him is a speech.

**The Thane** `the-spine-cub-thrives-they`
"The Spine cub thrives, they tell me. You brought it out of the snow on your own two feet. My grandfather's grandfather did the same, and we still sing about him. Badly."

**The Thane** `you-have-done-more-for`
"You have done more for our badgers than half my hold. So I will ask you what I ask few outsiders."

"Our King Badgers came from the Greatspine, over the sea, carried down as cubs by the first riders. The line wants new blood. Rubi rides for the Spine at first light: a den the riders have watched for three years, a wild sow with a litter. She will not give a cub up kindly. Ride with Rubi."

- ▸ `ride-for-the-spine-again` 🏔 Ride for the Spine again
- ▸ `ride-for-the-spine` 🏔 Ride for the Spine
- ▸ `bye` Bye

## spineAsk

`the-spine-expedition`
The Spine expedition

**The Spine expedition** `not-like-that-sleep-first`
"Not like that. Sleep first: the Spine eats tired wizards."

**The Spine expedition** `two-weeks-on-the-road`
Two weeks on the road and the sea, and four days up into the Greatspine on Rubi's badger and a borrowed one, through snow to the knee. The den is under an overhang of black rock above a frozen tarn. Rubi lays a hand on your arm.

"She's in. The cubs too: listen." A thin chittering under the rock. "She'll come out for us. Hide like a wall, so blades and claws are near wasted on her: magic's the thing. Every badger has its element. Hers she'll shrug off; the opposite gets under her hide, if we can find it. When she rears up and bellows, mind yourself."

- ▸ `face-her` ⚔ Face her
- ▸ `not-yet` Not yet

**The Spine expedition** `then-we-go-home-and`
"Then we go home and come back. The den will keep."

## spineFight

`she-backs-into-the-den`
She backs into the den, bleeding and furious, and lets you take one cub. Rubi wraps it in her cloak.

`rubi-drags-you-down-the`
Rubi drags you down the scree with the sow roaring behind. "She'll keep. We'll be back."

**Home from the Spine** `the-cub-rides-home-inside`
The cub rides home inside Rubi's cloak, biting everything. At Anvilmoot the Thane comes out to the pens himself to look at it.

"{C}," says Rubi. "Its mother's on the Spine, so it's yours. It has no mother here: your time is all it has. And it's wild-born: don't guess its favourite from the book."

The Badgermaster holds {gold} for you from the Thane.

{nameLine}

- ✦ `driven-off-the-spine-the` Driven off the Spine. The den will keep: ask the Thane when you're rested.

## riderTalk

`rubi-zmuid-badger-rider`
Rubi Zmuid, badger rider

**Rubi Zmuid, badger rider** `a-badger-friend-can-borrow`
"A Badger-friend can borrow one of ours. You're not that yet." She jerks her chin at the cub stalls. "Rear steady ones."

{nameLine}

- ▸ `borrow-a-war-badger` 🦡 Borrow a war badger

**Rubi Zmuid, badger rider** `youve-company-enough-send-someone`
"You've company enough. Send someone home and I'll find you one."

**Rubi Zmuid, badger rider** `a-smoke-quick-loyal-bites`
"{r}. A Smoke: quick, loyal, bites. It'll walk with you and fight beside you, and it'll go for anything that goes for you. Bring it back alive."

- ▸ `bye` Bye

**Rubi Zmuid, badger rider** `hows-my-badger-feeding-it`
"How's my badger? Feeding it? It eats worms, not wizards. Mostly."

**Rubi Zmuid, badger rider** `badger-friend-she-grins-the`
"Badger-friend." She grins. "The riders heard. You can have one of ours to walk with, if you'll look after it."

## groomTalk

`kopar-a-badger-groom`
Kopar, a badger groom

**Kopar, a badger groom** `i-do-your-stalls-now`
"I do your stalls now, every morning. The Badgermaster said. You do the cubs, I do the muck." He looks at the heap. "Fair's fair."

**Kopar, a badger groom** `we-had-to-net-one`
"We had to net one of yours. Took four of us." He shows you a fresh bite.

**Kopar, a badger groom** `rear-a-few-steady-ones`
"Rear a few steady ones and I'll muck out your stalls for you. Badgermaster's rule: we help them as help the badgers."
