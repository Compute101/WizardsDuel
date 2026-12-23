# The Laboratory bench

Fizzwick, and brewing. Used by `js/explore_lab.js`; how to read and edit this file: [README.md](README.md).

## build

**Fizzwick** `abandon-it-itll-be-a`
"Abandon it? It'll be a muddle, then: I can unweave it for you, but the time's gone." Tap ✕ again.

## intro

**Fizzwick** `the-recipe-slaps-a-card`
"The recipe!" {f} slaps a card on the bench. "Two pieces of {sp}, ground and dissolved: that makes a liquor sharp enough to strip varnish. First we neutralise it, then we distil the heart out of it. Titration, then the alembic. Every chemist in Albra does it this way; most of them just don't know it's magic."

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

**Fizzwick** `titration`
{line} (Titration: {sc})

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

## finish

_the result_

`to-the-drop`
to the drop

`distillation-of-the-heart-pure`
<tr><td>Distillation</td><td>{dYield}% of the heart, {dPure}% pure{either}</td><td><b>{d}</b></td></tr></table>

`you-scrape-the-half-made`
You scrape the half-made brew into a bottle. It's cloudy and faintly warm. "A muddle," {f} says kindly. "Bring it to me: I can unweave it back into {sp}."

`the-flask-clouds-over-and`
The flask clouds over and settles into something the colour of pond water. "A muddle," {f} sighs. "Nothing lost but the afternoon: I can unweave it back into {sp}. Again?"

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
