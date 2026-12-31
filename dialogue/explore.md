# Everyone else in Explore

Companions waiting at home, lessons, wounded gleaners, Wenna, the Lamplighter, toll crews and passers-by. Used by `js/explore.js`; how to read and edit this file: [README.md](README.md).

## KID_HELLO

`hello-there-little-wizard`
- Hello there, little wizard!
- What a fine staff you have!
- Lovely day for a walk.
- Mind how you go!
- Ooh, a wizard! Can you do a spell?
- Have you seen the river? It sparkles.
- Good day to you!

## GRUMBLE_DRESS

`thessaly-watches-the-knot-tied`
- Thessaly watches the knot tied. "Four pennies. It comes out of his wages."
- "Try not to bleed on the good linen," Thessaly says. "I paid for that."
- Brask and Oddny exchange a look. Thessaly is counting the pennies on her fingers.
- "There," Thessaly says, not looking. "Now stand in front of things again."

## sendHome

_send a companion to wait at a home (what's on their belt stays with the party, in the backpack)_

- ✦ `stays-here-and-waits-for` {companion} stays here and waits for you.
- ✦ `heads-off-to-wait-for` {companion} heads off to wait for you at {homes}.
- ✦ `goes-home-to-recover` {companion} can’t go on, and leaves for {homes} to recover: {injury}, {days}.
- ✦ `stays-here-to-recover` {companion} can’t go on, and stays here to recover: {injury}, {days}.

## injury

_how badly someone was hurt, in the middle of a sentence or at the start of one_

`light`
a light injury

`bad`
a bad injury

`grave`
a grave injury

## treat

_healing from your backpack for a companion who's been struck down: as they leave, or at their bedside_

**Your companion** `before-they-go`
{companion} is ready to be helped home. A bottle of something from your pack would have them back sooner.

**Your companion** `at-their-bedside`
You set out what you’re carrying. {companion} looks at the bottles with interest.

**Your companion** `drunk`
{companion} drinks it, pulls a face, and gets a little colour back.

**Your companion** `enough`
{companion} drinks it, and some colour comes back.

- ▸ `give` {potion}: {days} sooner ({left} left)
- ▸ `done` That’s all

## bringAlong

_a waiting companion falls in beside you again_

- ✦ `picks-up-their-pack-and` {companion} picks up their pack and falls in beside you.

## talkWaiting

_talking to a companion who's waiting for you: bring them along, swap them for someone, or leave them be_

- ▸ `leave-them-be` Leave them be
- ▸ `go-on` Go on

**Your companion** `looks-up-from-the-work`
{companion} looks up from the work. "Not yet, {yourName}. I'm not done." ({studyNote}.)

- ▸ `leave-them-to-it` Leave them to it

**Your companion** `still-recovering`
{said}

({studyNote}.)

- ▸ `give-them-something` Give them something to drink…
- ▸ `let-them-rest` Let them rest

**Your companion** `has-drilled-now`
{companion} has drilled {what}: {mastery} now.

**Your companion** `has-finished-teaching`
has finished teaching

**Your companion** `has-learnt`
has learnt

- ▸ `come-with-me` Come with me
- ▸ `swap-for` Swap: {companion} for {b}
- ✦ `stays-here-to-wait-for` {b} stays here to wait for you.
- ✦ `heads-off-to-wait-for` {b} heads off to wait for you at {homes}.
- ▸ `your-party-is-full-let` Your party is full (let someone go first)
- ▸ `wait-here-for-now` Wait here for now

## joinParty

_join the party, or, a companion when the party's full, wait at their home_

- ✦ `will-wait-for-you-at` {companion} will wait for you at {homes}. Your party is full.

## drillChoices

_drilling at home: any spell not Mastered yet; `at` is the home (they go there first if they're with you)_

**Your companion** `would-drill-at-three-days`
{companion} would drill {spellName} at {homes}: three days there, and a few hours by your own clock. It costs no XP, and it's the only way to master a spell.

- ▸ `go-and-drill-it` Go and drill it
- ▸ `not-now` Not now
- ▸ `go-home-and-drill-a` Go home and drill a spell…
- ▸ `drill-a-spell` Drill a spell…

**Your companion** `what-should-drill-drilled-spells`
What should {companion} drill? (Drilled spells land more often; Mastered, more still.)

## checkStudies

_a toast, once, when someone's lesson is done or they've recovered (after a sleep, on entering a map)_

- ✦ `go-and-fetch-them` {companion} {either} {homes}. Go and fetch them.
- ↳ {either} `has-finished-teaching-at` has finished teaching at
- ↳ {either} `has-finished-studying-at` has finished studying at
- ↳ {either} `has-recovered-at` is back on their feet at

## lessonChoices

_the choices for sending a ready companion off: self-taught at home, the next lesson on their path_

- ▸ `study-at` Study {lessonName} at {homes}

**Your companion** `would-go-to-to-learn`
{companion} would go to {homes} to learn {lessonName} alone: a week there, and a day by your own clock too. You can't call them back before they're done.

- ▸ `go-and-learn-it` Go and learn it
- ▸ `not-now` Not now
- ▸ `go-and-learn-something-new` Go and learn something new…

**Your companion** `what-should-learn`
What should {companion} learn?

## learnFromChoices

- ▸ `teaches` {t} teaches {lessonName}{either}

**Your companion** `would-go-with-to-and`
{t} would go with {companion} to {homes} and teach {lessonName}: a week there, and a day by your own clock too. Both leave the party till it's done, and you can't call them back early.

- ▸ `go-and-learn-it` Go and learn it
- ▸ `not-now` Not now
- ▸ `learn-from-a-friend` Learn from a friend…

**Your companion** `who-should-teach-and-what`
Who should teach {companion}, and what? (★ is on their path.)

## approve

- ✦ `approves-greatly` approves greatly.
- ✦ `disapproves-greatly` disapproves greatly.

## walkOut

_fed up: off home, and sulking there till you've made it up_

- ✦ `leaves-you-for` {companion} leaves you for {homes}. “{fillTalk}”

`im-done`
I’m done.

## giveGift

- ▸ `walk-on` Walk on

## talkAlly

- ▸ `walk-on` Walk on

## meetBand

**The crew’s leader, of their crew** `the-toll-is`
{toll}

The toll is {toll2}.

- ▸ `pay` Pay {toll}
- ✦ `they-step-aside-pleasure-doing` They step aside. "Pleasure doing business."
- ▸ `pay-in-spill` Pay in spill ({inSpill})
- ✦ `they-weigh-the-crystals-and` They weigh the crystals and wave you on.
- ▸ `fight` Fight

## GREET

`morning`
- Morning!
- Good day.
- Afternoon.
- Lovely day.
- Mind your step.

## talkTo

**Someone in town** `the-big-badger-snuffles-your`
The big badger snuffles your hand, sneezes, and goes back to looking for worms.

- ▸ `bye-badger` 👋 Bye, badger!
- ▸ `bye` 👋 Bye!

### wounded

**wounded** `is-propped-against-the-wall`
{ev} is propped against the wall, a leg bound with a torn sleeve. "Don't. I'm done fighting. My crew left me." A pause. "Take me with you? I can still {either}."

- ↳ {either} `draw-a-bow` draw a bow
- ↳ {either} `swing-a-sword` swing a sword
- ▸ `take-with-you` Take {ev} with you
- ✦ `limps-after-you-allies-fight` {ev} limps after you. (Allies fight beside you when there is room.)
- ▸ `leave-them-some-bread` Leave them some bread

**wounded** `youll-tell-marda-at-the`
"You'll tell Marda? At the Gleaners' Rest, inside the Wardgate. Please."

**wounded** `cannot-stand-theres-a-safe`
{ev} cannot stand. "There's a safe house in Cindergate, the Gleaners' Rest. Tell old Marda where I am. She'll send someone. She always sends someone."

- ▸ `ill-tell-her` I'll tell her
- ✦ `find-marda-at-the-gleaners` Find Marda at the Gleaners' Rest, in Cindergate.
- ▸ `not-my-problem` Not my problem

### wenna

**Wenna the Baker** `a-round-woman-of-ember`
A round woman of ember-light, kneading dough that glows. "Customers! Nobody comes any more but the gleaners, and they never pay." She doesn't seem to know what she is. "Bring me two of the little orange stones and you shall have a loaf, still warm."

- ▸ `trade-2-cinderglass-for-a` Trade 2 cinderglass for a loaf (+20 HP)
- ✦ `the-bread-is-hot-enough` The bread is hot enough to burn. It is the best thing you have ever eaten.
- ▸ `ask-about-the-city` Ask about the city

**Wenna the Baker** `the-collegium-bought-forty-loaves`
"The Collegium bought forty loaves every Thursday. Then one Thursday the sky went white, and now it is always Thursday." She smiles. "Isn't that nice?"

### lamplighter

**The Lamplighter** `a-tall-gentle-figure-of`
A tall, gentle figure of soft golden light, his pole still in his hand. "Every lamp in the city, every night. Somebody has to." He tips his hat. "The dark ones will trade for nightglass, if you have it. I will trade you light."

- ▸ `trade-2-nightglass-for-a` Trade 2 nightglass for a potion
- ✦ `he-pours-a-little-of` He pours a little of his own light into a bottle.
- ▸ `ask-about-hollowmeres-lanterns` Ask about Hollowmere's lanterns

**The Lamplighter** `hollowmere-i-walk-out-there`
"Hollowmere? I walk out there some nights. Old habits. They never see me, but the lamps get lit." He looks pleased. "Somebody has to."

## elixirTick

_an elixir drunk outside a fight wearing off (docs/potions-design.md, "Elixirs")_

- ✦ `the-wakefulness-wears-off` The Wakefulness wears off, and the tiredness comes back with interest.
- ✦ `the-fleetfoot-wears-off` The Fleetfoot wears off: your legs are your own again.
- ✦ `the-shade-elixir-wears-off` The Shade Elixir wears off: you can be seen again.

## drinkElixir

_drinking an elixir from the satchel_

- ✦ `you-already-have-in-you` You already have {name} in you, waiting for your next fight.
- ✦ `you-drink-the-it-sits` You drink the {name}. It sits warm and waiting: it will be on you when your next fight starts.
- ✦ `already-wide-awake` You are already wide awake on Wakefulness: a second would stop your heart.
- ✦ `you-drink-the-wakefulness` You drink the Wakefulness. Your eyes snap open; the weariness drains away, for now.
- ✦ `you-drink-the-fleetfoot` You drink the Fleetfoot. Your feet feel like they belong to someone in a hurry.
- ✦ `you-drink-the-shade-elixir` You drink the Shade Elixir. The light seems to slide off you.

## stock

_a licensed dealer's shelf: limited stock, all back at dawn every few days (docs/potions-design.md, "Buying")_

- ▸ `buy` Buy {a} {item} ({price}{left})
- ↳ {left} `left` , {n} left
- ▸ `sold-out` {item}: sold out (back {when})
- ↳ {when} `tomorrow` tomorrow
- ↳ {when} `the-day-after-tomorrow` the day after tomorrow
- ↳ {when} `in-days` in {n} days
- ✦ `wrapped` {A} {item}, wrapped and sealed with the licence stamp.

## poison

_poisons and a poisoned wound (docs/potions-design.md, "Poisons")_

- ✦ `your-wound-is-poisoned` The blade was dirty: your wound burns and blackens at the edges. It's poisoned, and it won't close till you find an antidote.
- ✦ `it-wont-close` The poisoned wound won't close while you sleep. You need an antidote, a Greater Remedy or a healer.
- ✦ `you-coat-their-edge` {who} holds out the {edge}, and you work the Blade Venom in with a rag, careful not to touch it. It will be there when the next fight starts.
- ✦ `you-drink-the-antidote` You drink the antidote. It tastes of iron and bitter leaves, and the burning in your wound goes out.
- ✦ `they-drink-the-antidote` {who} drinks the antidote and pulls a face. The angry colour drains from the wound.
- ✦ `the-greater-remedy-draws-it` The Greater Remedy draws the poison out of your wound.

## mendArmour

_every town has a smith who mends the armour that broke on someone in your party: at Stonedeep it's the third button on the world map's panel_

- ▸ `mend` 🔨 Mend {who}’s {suit} ({price})
- ✦ `done` A few minutes’ hammering, and {who}’s armour is sound again.
- ✦ `short` You can’t pay the smith that much.
