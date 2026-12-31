# The Laboratory bench

Fizzwick, and brewing. Used by `js/explore_lab.js`; how to read and edit this file: [README.md](README.md).

## build

**Fizzwick** `abandon-it-itll-be-a`
"Abandon it? It'll be a muddle, then: I can unweave it for you, but the time's gone." Tap ✕ again.

**Fizzwick** `leave-it-itll-only-settle`
"Leave it? It'll only settle back into a muddle. Nothing lost; we can try again." Tap ✕ again.

## intro

**Fizzwick** `the-recipe-slaps-a-card`
"The recipe!" {f} slaps a card on the bench. "Two pieces of {sp}{herb}. Three stations: {list}. Every chemist in Albra does it this way; most of them just don't know it's magic."

- ↳ {herb} `and-a-bunch-of` and a bunch of {herb}
- ↳ {herb} `and-a-sprig-of` , and a sprig of {herb} for luck

## startTitration

_1. titration_

**Fizzwick** `the-liquor-assays-at-mol`
"The liquor assays at <b>{Ca} mol/L</b>, {v0} mL of it, and the lime water's <b>{Cb}</b>. You can work out the endpoint yourself, can't you?"

**Fizzwick** `itll-want-somewhere-between-and`
"It'll want somewhere between <b>{range}</b> and <b>{range2} mL</b>. Pour to the low end, then drop by drop."

**Fizzwick** `lime-water-in-the-burette`
"Lime water in the burette. Red-leaf in the flask: see how red it is? That's the sharpness. Let lime water in until it turns violet and stays violet. A drop or two past and it goes blue; more, and it's green and soapy." {hint}

**Fizzwick** `liquor-ml`
<b>Liquor</b> {v0} mL{either}

- ↳ {either} `mol-l` · {Ca} mol/L

## endTitration

**Fizzwick** `violet-spot-on-to-the`
"Violet! Spot on, to the drop. Lovely." {f} makes a mark on the slate.

**Fizzwick** `a-shade-sharp-drops-short`
"A shade sharp: {x} drops short. It'll bite a little."

**Fizzwick** `over-by-drops-a-little`
"Over by {off} drops: a little soapy. Drinkable."

**Fizzwick** `thats-still-sharp-as-a`
"That's still sharp as a tack. You stopped far too soon."

**Fizzwick** `green-as-a-frog-thats`
"Green as a frog. That's well over: it'll taste of soap and do nobody any good."

## updTitrate

**Fizzwick** `take-your-time-says-not`
"Take your time," {f} says, not meaning it. "Only it'll be dinner soon."

## startDistil

_2. distillation_

**Fizzwick** `into-the-alembic-three-things`
"Into the alembic. Three things come over, one after another: the heads first, at about {bp}°, then the heart at {bp2}°, then the tails at {bp3}°. Watch the thermometer: it climbs, then holds while a fraction boils, then climbs again. Keep the heart; slop the rest. Gently does it: a fierce flame smears them together, and a fiercer one boils over."{either}

- ↳ {either} `ill-tell-you-when-to` "I'll tell you when to switch."

## recvLabel

`collecting-the-draught-switch-to`
⚗ Collecting the draught: switch to slops

`collecting-slops-switch-to-the`
🗑 Collecting slops: switch to the draught

## updDistil

`the-hearts-all-over-whats`
"The heart's all over. What's left is tails: cloudy, see? Slops. Douse it when you're ready."

`its-barely-simmering-a-touch`
"It's barely simmering. A touch more flame, or we'll be here till Michaelmas."

`there-its-holding-at-thats`
"There! It's holding at {bp}°: that's the heart. Switch to the draught!"

`its-climbing-again-the-hearts`
"It's climbing again: the heart's done. Back to the slops!"

`heads-coming-over-sharp-smelling`
"Heads coming over: sharp-smelling stuff. You'll know the heart by its colour."

## boilOver

`hp`
{x} (−{dmg} HP)

`whoomph-the-alembic-boils-over`
WHOOMPH. The alembic boils over in a gout of steam and you snatch the flame away. {f}'s eyebrows are slightly shorter. "Gently, I said! Gently!"

`it-spits-and-foams-over`
It spits and foams over the top; a splash scalds your wrist. {f} wipes soot off his spectacles, delighted. "Ha! That's chemistry. Lower flame."

`a-geyser-of-foam-hits`
A geyser of foam hits the ceiling. {f} doesn't even look up. "Third one this week. Gentler!"

## unweaveIntro

_unweaving a muddle: the crystallisation station alone_

**Fizzwick** `its-all-still-in-there`
"It's all still in there," {f} says, tipping the muddle into a flask, "{sp} and the rest of it, tangled together. Heat it and the whole lot dissolves. Then we crystallise: the quintessence comes out of the liquor first, and clean, if you let it. Crash it out and it drags the muck with it, and we're back where we started."

## stationDone

_after each station_

`score`
{line} ({station}: {score})

## endDistil

**Fizzwick** `a-clean-heart-and-most`
"A clean heart, and most of it," {f} says, sniffing the receiver. "Lovely."

**Fizzwick** `some-tails-in-it-or`
"Some tails in it, or some heart in the slops," {f} says. "It'll do."

**Fizzwick** `thats-mostly-slops`
"That's mostly slops," {f} says, peering in. "Watch the thermometer: it holds, then climbs."

## assay

_the flame assay_

**Fizzwick** `first-is-it-clean`
"First, is it clean? Gleaners cut their spill with whatever's cheaper. Every salt colours a flame its own way: pure {elem} spill carries {salt}, and burns {flame}. A grain that's been cut flickers now and then with the other one's colour. {ask}"

- ↳ {ask} `three-grains-pure-or-cut` Three grains: pure, or cut? Watch closely.
- ↳ {ask} `three-grains-normal` Three grains. Pure, or cut, and with what? The chart's on the wall.
- ↳ {ask} `three-grains-hard` Three grains. Pure, or cut, and with what? You'll know your colours, I hope.

`grain-of-it-catches`
Grain {i} of {of}: it catches with a hiss. Watch the flame…

`its-burnt-away`
It's burnt away. Pure, or cut?

**Fizzwick** `pure-as-a-bell`
"Pure as a bell. Well spotted."

**Fizzwick** `cut-yes-well-spotted`
"Cut, yes: {flame} in it. {Cut} spill. Well spotted."

**Fizzwick** `cut-yes-but-that-was`
"Cut, yes, but that was {cut} spill: {flame}, not {said}."

**Fizzwick** `no-that-grain-was`
"No: that grain was {truth}."

- ↳ {truth} `cut-with` cut with {cut} spill ({salt}, {flame})
- ↳ {truth} `pure` pure

**Fizzwick** `all-three`
"All three! You've a chemist's eye," {f} says. "We'll pick the cut grains out."

**Fizzwick** `near-enough`
"Near enough. I'll pick out the worst of it."

**Fizzwick** `hm-some-of-thats-going`
"Hm. Some of that's going in, cut or not. We'll see."

## weigh

_the balance_

**Fizzwick** `tempers-it`
"{H} tempers it: it goes {a} {parts} of {herb} to {b} of spill, by weight. Here's {spill} grams of spill, weighed out. {then}"

- ↳ {then} `weights-on-for-you` I've put the brass weights on for you: {target}. Add {herb} till the beam lies level.
- ↳ {then} `thats-of-put-the` That's {target} of {herb}. Put the weights on, then add {herb} till the beam lies level.
- ↳ {then} `work-out-how-much` Work out how much {herb} that wants, put the weights on, and weigh it.

## endWeigh

**Fizzwick** `to-the-grain`
"To the grain!" {f} tips the {herb} into the mortar.

**Fizzwick** `a-touch-heavy`
"A touch heavy: {off} out. It'll be a shade bitter."

**Fizzwick** `a-touch-light`
"A touch light: {off} out. It'll be a shade sharp."

**Fizzwick** `you-weighed-it-against`
"You weighed it against {pan}, and it wanted {target}. That's well out."

**Fizzwick** `that-beam-wasnt-level`
"That beam wasn't level, was it? {off} {way}."

## heat

_the water bath_

**Fizzwick** `into-the-water-bath`
"Into the water bath. It only goes when it's warm, and once it's going it warms itself: the hotter it gets, the faster it goes, and the faster it goes, the hotter it gets. Too cool and it dawdles; over {scorch}° it scorches; at {foam}° it foams over the top. {then}"

- ↳ {then} `keep-it-lively` Keep it lively and keep it in hand.
- ↳ {then} `keep-it-between` Keep it between {lo}° and {hi}°: bellows to warm it, cold water round the flask to cool it.

`it-foams-up-the-neck`
It foams up the neck and over in a hot gush; you snatch your hand back. (−{dmg} HP) "Cold water!" {f} cries, far too late.

**Fizzwick** `its-catching`
"It's catching! Smell that? Cool it, cool it!"

`it-starts-to-fizz`
It starts to fizz and climb on its own. "There it goes," {f} says. "Now don't let it run."

## endHeat

**Fizzwick** `gone-right-through`
"Gone right through, and not a whiff of scorching," {f} says. "Off it comes."

**Fizzwick** `smell-that-scorched`
"Smell that? Scorched. It ran away from you: cold water sooner."

**Fizzwick** `not-all-of-it-took`
"Not all of it took: it wanted to be warmer for longer."

## crystal

_crystallisation_

**Fizzwick** `hot-the-liquor-holds`
"{start} Hot, the liquor holds the lot; cool, it can't, and out it comes as crystals. Cool it too fast and it crashes out in a snow of tiny ones full of mother liquor: cloudy. A seed crystal dropped in just as it saturates gives it something to grow on; then cool it slowly, and finish on ice for the last of it. {when}" ({secs} seconds, then I filter it.)

- ↳ {start} `last-we-crystallise-it` Last, we crystallise it.
- ↳ {start} `there-all-dissolved` There: all dissolved. Now it's the same as any crystallisation.
- ↳ {when} `saturates-marked` It saturates at about 70°: that's when to seed. I've marked it.
- ↳ {when} `saturates` It saturates at about 70°.
- ↳ {when} `watch-for-the-haze` Watch for the haze: that's it saturating.

`the-seed-crystal-sinks`
The seed crystal sinks and melts away. "Too warm yet: it isn't saturated."

`already-full-of-crystals`
It's already full of crystals; the seed just joins them.

`the-seed-catches-the-light`
The seed catches the light and starts to grow, a facet at a time. "That's it. Now slowly…"

`it-goes-suddenly-cloudy`
It goes suddenly cloudy: a snow of tiny crystals all at once. "It's crashed out!" {f} winces.

## endCryst

**Fizzwick** `look-at-those`
"Look at those!" {f} holds one up to the candle. "Clear as ice and big as peas."

**Fizzwick** `a-snow-of-little-cloudy`
"A snow of little cloudy ones. It crashed out: seed it, and cool it slower."

**Fizzwick** `most-of-its-still`
"Most of it's still in the liquor. Colder, at the end: put it on the ice."

**Fizzwick** `fair-crystals`
"Fair crystals. A little cloudy."

## finish

_the result_

`to-the-drop`
to the drop

`you-scrape-the-half-made`
You scrape the half-made brew into a bottle. It's cloudy and faintly warm. "A muddle," {f} says kindly. "Bring it to me: I can unweave it back into {sp}."

`the-flask-clouds-over-and`
The flask clouds over and settles into something the colour of pond water. "A muddle," {f} sighs. "Nothing lost but the afternoon: I can unweave it back into {sp}. Again?"

`it-comes-over-so-clean`
It comes over so clean and strong that {f} has to fetch a second bottle. "Two of them! {elixir}, and enough for two fights. I'd sell my hat for hands like that."

`it-settles-bright-in-the`
It settles bright in the bottle. "{elixir}," {f} says, corking it, "and a good one. Mind you drink it at the right moment."

`its-thin-but-it-took`
It's thin, but it took. "{elixir}," {f} says. "Just the one bottle out of that: a steadier hand would have got two."

`it-settles-slow-and-heavy`
It settles slow and heavy in the bottle, cool as a cellar, and the colour goes all the way down. {f} tips it against the light and whistles. "A Greater remedy. That'll knit a mage back together overnight. Drink it after the fight, mind, not in it: it works by the hour."

`it-comes-over-thick-and`
It comes over thick and steady and smells of rain on stone. "A Remedy," {f} says, corking it. "Not quick, but thorough: drink it and walk, and you'll be mended by the next town."

`its-thin-but-its-steady`
It's thin, but it's steady. "A Lesser remedy," {f} says. "It'll mend you a little over an afternoon. Steadier hands next time."

`it-runs-clear-as-a`
It runs clear as a jewel and glows faintly in the bottle. {f} holds it up to the window and goes quiet. "That," he says at last, "is a Greater draught. I've known Masters who couldn't."

`a-good-clean-draught-warm`
A good clean draught, warm to hold. "A proper Healing draught," {f} says, corking it. "Any dealer would take that."

`its-thin-and-a-bit`
It's thin and a bit cloudy, but it's a draught. "Lesser," {f} says. "It'll take the edge off a bad day. Steadier hands next time."

### rare — what a rare herb did, after the line above

`silverleaf`
"And the {herb} held it together," {f} adds, "or that would have been a muddle."

`woundbloom`
The {herb} has turned the liquor faintly violet. "Stronger than it had any right to be," {f} murmurs.

`deepcap`
"The {herb} swelled it," {f} says, reaching for another bottle. "One more than there should be."

`elfsorrel`
"And the {herb} left this at the bottom," {f} says, pouring off a little green phial: an antidote.

## finishUnweave

_the unweaving's result_

`tips-the-crystals-out`
{f} tips the crystals out onto a cloth: {n} clean pieces of {sp}, and a puddle of brown liquor left behind. "There. Good as new, and nothing lost but the afternoon."

`you-let-it-cool`
You let it cool. It settles back into the same cloudy muddle. "No harm done," {f} says. "Again whenever you like."

`grey-and-sticky`
The crystals come out grey and sticky and slump back into the liquor as it cools. "Too much muck came with it," {f} says. "It's a muddle still. Seed it as it saturates, and cool it slower. Again?"
