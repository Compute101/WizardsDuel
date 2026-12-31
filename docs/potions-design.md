# Potions, elixirs and poisons (design, partly built)

The user's brief (December 2026): potions are too easy to come by and too cheap, and one day you should be able
to make them yourself. Dealers keep a **limited stock that refills**. Two kinds of healing: **temporary** healing,
like Mary's heal in a duel, which can last more than one fight and winds down over about an hour, and
**restorative** healing, which is permanent but takes hours of game time to work, so you can't drink one in or
after a fight and expect it to save you. Room for lesser and greater potions, elixirs with interesting effects
(invisibility and such) and poisons.

Mostly not built yet: what is built is under "Built so far". Numbers are first guesses, to be tuned.

## Built so far (December 2026)

The user's rules for rest and where healing comes from:

- **A night's sleep mends about a tenth** of your max HP (`SLEEP_HEAL` in `js/explore.js`: a bed 10%, a camp
  5%; allies too). It used to heal you to full at an inn, 60% at a camp. Every bed works this way: the inns, the
  wayside inns, Marda's hearth, Stonedeep's guest-hall, the Thane's alcoves, the badger lodge, Gilden's caravan
  stops.
- **Healers still make you whole:** Canon Marrow at the Orrin Memorial in Wrenford (free, as before), so you're
  good until you leave Wrenford; and the Healing House at Elfhome (Essyllt's herbs).
- **Gilden sells potions:** Ebenezer Quarle, the licensed apothecary on Exchange Square (`gd_apothecary` in
  `js/explore_gilden.js`, 10 shillings; stand-in art, `js/placeholders.js`). No stock limit yet (build step 1).
- **Corvanthe sells none:** you prepare and bring your healing, except what you find as loot. Marda no longer
  sells potions; a fled shop's honesty box in Corvanthe is a one-off find of one potion, not a sale
  (`inCorvanthe` in `js/explore.js`; rooms there carry `city`). Wenna's loaf and the Lamplighter's brew (both
  traded for the sector's spill) stay, as they're loot turned into healing.
- **Carrying and the inventory screen** are built: one shared backpack, a belt of 4 for you and each
  companion, drunk from in a fight (see "The inventory screen").
- **Brewing at the Laboratory bench** is built (see "As built: the bench" under section 3).
- **Remedies** are built (see "As built: remedies" under section 1).
- **Limited stock at the licensed dealers** is built (see "As built: the dealers' shelves" under section 2).
- **Rare herbs** are built (see "As built: rare herbs" under section 3).

---

## What there is now

- One potion: drink it from the satchel, +30% of max HP at once (`POTION_HEAL`). It can't be drunk in a fight.
  (Only Hallowmark's soldiers drink in battle, through their gear: `HALLOW_GEAR`, `action.potion` in
  `js/game.js`.)
- Bought for 8–10 shillings from Widow Coyle, Master Orme, Quarle in Gilden, honesty boxes outside Corvanthe,
  the wayside innkeepers and road pedlars; brewed at the Laboratory bench (2 spill, see section 3) and distilled by the Lamplighter (2 nightglass); handed out freely (the Year alone
  gives about 15).
- **How wounds already work** matters here: in an Explore fight you keep the *lowest* HP you fell to
  (`exploreFight.low`), so healing in battle only buys time. A night's sleep mends 10% (a camp 5%); Canon Marrow
  and the Healing House heal you whole. Field battles already have **temporary HP** (`tempHp` / `settleLows` in
  `js/field_battle.js`: healing in a fight shows hatched pale gold over the bar and is gone when the fight ends),
  which is what vigour will use.

## Time in the game

A game day is 16 minutes of play (`DAY_MS`), so **one game hour is 40 seconds of real walking**, and a fight
adds 20 game minutes. "Winds down over an hour" would be under a minute of walking: about one fight and a
stroll. So the timers below are given in game hours *and* what they feel like in play. There's no day counter
yet (`clock` is minutes since midnight); stock that refills needs one (`day` in the save, counted up at
midnight).

## Currency

Settled since this was written: main brought in three coins (`js/money.js`, `Money`): 12 copper **pennies** to
the silver **shilling**, 20 shillings to the gold **crown**, every amount kept in pennies. Each old "gold" is a
shilling. Prices below are in shillings unless they say otherwise.

---

## 1. Healing, two kinds

### Vigour: temporary healing

**Decided (the user):** vigour is a **single-battle potion**. Drunk in a fight (as your turn) it gives temporary
HP, the same pale gold band field battles already draw (`tempHp`); damage takes it first, and whatever is left
is gone when the fight ends. It's the potion version of a spell's heal: it keeps you standing, it doesn't mend
you. The ebbing-over-an-hour version below is kept for reference only.

(Earlier idea, not adopted:) A **draught of vigour** gives temporary HP: a pale gold band over the top of your HP bar. Damage takes vigour
first. It **ebbs away on its own** (linearly) over its time, whether you're hurt or not, and goes when you
sleep.

- It can be drunk before a fight (going in topped up) or **in a fight as your turn** (like Hallowmark's
  soldiers: a Protection pick, an Action-style choice in the wheel's centre or a satchel button by the
  wheel; no minigame).
- In battle it adds to your HP *and* your max HP for that fight, so nothing caps it. After the fight, what you
  lost comes off the vigour first and your real HP only after (it works with `exploreFight.low`: real HP after
  = min(real before, lowest point), vigour after = whatever of it was left at that lowest point).
- Only one vigour at a time: a new draught replaces what's left if it's bigger.

| | Vigour | Lasts (game) | In play |
|---|---|---|---|
| Lesser Draught | +15% of max HP | 1 h | about one fight |
| Draught of Vigour | +30% | 2 h | two or three fights close together |
| Greater Draught | +50% | 3 h | a run through a district |

With vigour lasting one fight, the table's "Lasts" column goes; the three strengths stay (+15 / 30 / 50%).

### Remedies: restorative healing

A **remedy** mends real HP, slowly: it restores its amount spread over several game hours, while you walk,
rest or travel. It doesn't work during a fight (the clock's stopped then anyway) and it can't be rushed. Drink
one after a hard fight and it'll mend you by the next town, not for the next fight. **One remedy at a time
(decided):** drink a second while one is working and you feel sick and throw it up: the second is wasted, the
first works on.

| | Mends | Over (game) | In play |
|---|---|---|---|
| Lesser Remedy | 20% of max HP | 4 h | under 3 minutes of walking |
| Remedy | 40% | 6 h | a road leg, or a sleep |
| Greater Remedy | 70%, and lifts one lasting ailment (poison, a deep wound) | 8 h | a night |

A night's sleep mends only a tenth, so remedies are the way to mend between towns: on the road, in Corvanthe
(nothing is sold there), in the Delve and on the Front.

The HP bar would show both: a gold band for vigour (shrinking), a faint green ghost for what a remedy still
has to mend. The satchel lists what's working and for how long.

### As built: remedies (December 2026)

- **Three strengths** (`ITEMS` in `js/explore.js`: `remedyLesser` 20% over 4 h, `remedy` 40% over 6 h,
  `remedyGreater` 70% over 8 h; `mend` and `hours` on the item), drawn as the blue loot-sheet bottle. They don't
  go on a belt: no use in a fight.
- **Drinking** (the Backpack tab's card: Drink it now, or a hurt companion drinks it; `drinkRemedy`) starts a
  mend: `{left, per, acc, name}`, yours in `mending` (by wizard key, saved), a companion's as `a.mend` on their
  party entry. **One at a time:** a second while one is working comes straight back up and is wasted.
- **It works as time passes:** `mendTick(min)` from `passAwake` (walking, fights, lectures, travel, the bench)
  and from `sleep` (the night's hours), so a remedy and a night's sleep add up. Companions waiting at home mend
  too. Nothing heals in a fight (the clock's stopped). The ailment Greater cures waits for ailments (section 5).
- **Shown:** a faint green ghost behind the HP bar for what's still to mend (the top bar and the satchel), its
  tooltip, and a ✚ Mending chip on the Party tab (HP left, about how many hours). A toast when it's done.
- **Where:** Widow Coyle sells a Lesser remedy (6 shillings), Master Orme a Remedy (11 shillings); the
  Greater is brewed only. At the **bench**, Water and Earth spill brew remedies instead of draughts, the same
  three grades (`REMEDY_SPILL` / `REMEDY_OF` in `js/explore_lab.js`; Fizzwick says so). Prices are today's
  (draughts at 8–9 shillings), not section 2's, until dealers' stock and the price rise come in.

### Where the old potion goes

The existing "potion" becomes the **Draught of Vigour** (`potions` in a save converts one for one). The +30% at
once disappears.

---

## 2. Buying: licensed dealers, limited stock

Only **licensed dealers** sell (the University's Statutes license them, which is also why brewing your own is
a story beat). Each keeps a **stock per item that refills every few days** (`stock` per dealer in the save,
refilled at dawn on its day by the day counter). What they stock says who they are:

| Dealer | Stocks (each refills) | Price |
|---|---|---|
| Widow Coyle, Wrenford | Lesser Draught 3, Draught 2, Lesser Remedy 2 (every 3 days) | 12 / 22 / 15 |
| Master Orme, Hollowmere | Draught 2, Remedy 1 (every 4 days) | 24 / 30 |
| Old Marda, the Gleaners' Rest | Lesser Draught 2, Remedy 1, an antidote (every 3 days) | 14 / 32 / 10 |
| A Gilden apothecary (new) | everything but the Greater ones, more of it, dear (every 2 days) | +25% |
| Mother Agathe, Wrenford | herbs and her tonic (as now), and the brewing herbs | |
| The Undercroft's smugglers, later Gilden's back streets | poisons, Invisibility, no questions (every 5 days) | |

- Stop selling: the wayside innkeepers, honesty boxes, road pedlars (a pedlar might sell one Lesser Draught at
  a mark-up, or herbs). The innkeeper keeps the bed.
- **Greater** anything is never on a shelf: brewed, found or given.
- Out of stock: "Come back Thursday" (the dealer says which day it refills).
- Rewards shrink: the Year gives about 6 instead of 15 (the Tutor's 2 become 1 Draught and 1 Lesser Remedy,
  lectures give a herb or a Lesser Draught, Finals give a Greater Remedy).

### As built: the dealers' shelves (December 2026)

- **Three licensed dealers** keep a shelf (`DEALERS` in `js/explore.js`), each item's stock full again at dawn
  (06:00) every few days, counted on the game's own day counter (`days` / `gameMin`, `dawnDay`); the shelves are
  saved as `stock` (dealer → `{day, left}`); a dealer's first visit finds a full shelf, and a thing added to a
  dealer later starts full.

| Dealer | Every | Shelf | Price (shillings) |
|---|---|---|---|
| Widow Coyle, Wrenford (`coyle`) | 3 days | Lesser draught 3, Healing draught 2, Lesser remedy 2 | 6 / 12 / 8 |
| Master Orme, Hollowmere (`orme`) | 4 days | Healing draught 2, Remedy 1 | 13 / 14 |
| Ebenezer Quarle, Gilden (`quarle`) | 2 days | Lesser draught 4, Healing draught 3, Lesser remedy 2, Remedy 2; Mana Draught, Frost Tonic, Ember Tonic 1 each, Fleetfoot 2 | 8 / 15 / 10 / 17; 14 / 12 / 15 / 9 |

- **In talk:** `folkApi.shelfChoice(dealer, item, price, toast)` makes the buy button: "Buy a lesser draught
  (6 shillings, 3 left)", or greyed out "Healing draught: sold out (back the day after tomorrow)" (`restockWhen`:
  tomorrow / the day after tomorrow / in n days; the game has no weekdays). `folkApi.stockLeft` reads a shelf.
  Words in `dialogue/explore.md`, `## stock`.
- **Stopped selling:** the Wren's Nest and the wayside inns' keepers (beds and dressings only), and the road
  pedlar sells his one Lesser draught at a mark-up (10 shillings) instead of draughts. A shop's honesty box
  outside Corvanthe sells its one potion once (`rooms[id].shelf`, as Corvanthe's is a one-off find). Gilden's
  smugglers' wardrobe already had its own small stock. Mother Agathe's tonic and herbs are unchanged.
- **Prices up:** a healing draught was 8 shillings at Coyle, 9 at Orme, 10 at Quarle.
- **Rewards trimmed (lightly):** a lecture's prize is a Lesser draught, Finals give 2 draughts, not 3. The other
  Year rewards (Matriculation, Collections, the trip, the Undercroft, the finale) are as they were.
- **Not built:** Marda's shelf (Corvanthe sells no healing, the user's later rule), antidotes (with poisons).

## 3. Brewing your own

Taught at the Laboratory after Matriculation: **Fizzwick's Alchemy practical** (a recipe card like the primers,
then a brewing minigame). The Statutes allow students to brew only under a Master's eye, so at first you brew
at the Laboratory's alembic; later a **licence** (an exam, or Fizzwick's word) lets you brew at any alembic you
have: your own lodging, the safe house, a camp kit (a portable alembic, bought or found).

- **A recipe is spill + herbs.** The spill's element sets what the brew does (below); the herbs set its
  strength (common herbs → Lesser, a rare one → standard, a rare one plus a second spill → Greater).
- **Herbs:** Mother Agathe sells the common ones (feverfew, comfrey, nightshade root…); rare ones are found:
  the Physic Garden, the Moriquende (Elfhome's healers, a forage task), the Anvilfells (deepcaps from the
  Delve), the Wound's edges. A few in rooms as loot.
- **Brewing takes time:** an hour or two of game time at the alembic (the clock runs, so you're awake longer).
- **A brewing minigame (decided: yes)** follows the casting ones: watch the alembic's colours change in an order
  (the spill's glyphs again, tying it to the Arcana alphabet) and stop the flame at each. A slip gives a
  weaker potion, or a curdled one.
- **No selling your brews** (the user's call, December 2026): you don't make a living selling potions. Spill
  is worth more to you as spill (selling it, a commission, an elixir you need), so you brew only when you
  want the potion itself. Nobody buys brews: not the dealers, not the smugglers, licence or none.

### As built: the bench (December 2026)

The user's calls: based on real chemistry, not too long, it uses up what goes in, and a failure costs only time
(no poison: poisons are useful, and nobody should fail on purpose to get one). It replaced Fizzwick's old
"2 spill for a potion".

A brew takes about 2–3 minutes: the recipe card, titration (about 30–60 s), the alembic (about 40–55 s at a
steady flame: the heart comes over from about 20 s and Fizzwick douses it 14 s after it's done; a timid flame
can run to the 150 s limit) and the result.

**The look** (the user asked for it more fantastical, magical alchemy): an alchemist's cell drawn in canvas, no
art files. A stone wall with a moonlit gothic window, shelves of glowing jars and the Arcana circle turning
slowly on the wall (the still parts painted once a size into an off-screen canvas, `paintRoom`; the circle once,
`glyphRing`); a dark oak bench with a brass edge, candles, motes drifting up in the spill's colour, and a chalked
sigil under the work that glows in the liquor's colour (`sigil`). Brass stand with a crystal finial and a runed
stopcock; a brick athanor with salamander fire (a blue root, sparks); a glass cucurbit with vapour curling up in
the boiling fraction's colour; a copper helm whose rune glows while the heart comes over, its beak through a
glass cooling sleeve of running water; receivers with parchment tags; the thermometer on an arched oak plaque.
The page round it is parchment and gilt in Cinzel and IM Fell English (`css/lab.css`).

- **Unlocked** when the Laboratory's samples are in (`y.samples.stage === 'done'`, `js/explore_year.js`).
  Fizzwick's talk then offers **Brew a draught at the bench** (2 spill of one kind, `LAB_BREW` in
  `js/explore_folk.js`) and, while you carry one, **Unweave a muddle**.
- **The game** is `js/explore_lab.js` (`ExploreLab.brew(api, {elem, spillName, name, face, again})`, a
  screen over the map, `css/lab.css`), two stations, a minute or two each:
  1. **Titration.** The spill is dissolved into a sharp liquor (a strong acid, 25 mL) and neutralised from a
     burette of lime water (0.100 mol/L, a strong base) with **red-leaf** (red cabbage juice) as the
     indicator. The pH is worked out properly (`pHAt`, water's own ions included), so it leaps from about 4 to
     10 in one drop at the endpoint: pink through purple to violet, then blue, teal and green. Hold to pour,
     one drop (held, it drips), swirl (a drop's colour shows where it lands and mixes in slowly, faster when
     swirled). Within a drop scores 100, then 9 a drop off (`T`). By difficulty (the profile's casting one):
     Easy marks the endpoint on the burette, Normal gives a 3 mL range, Hard gives the liquor's strength and
     leaves you to work it out (C₁V₁ = C₂V₂).
  2. **Distillation at the alembic.** Three fractions: the heads (64°), the heart (82°, in its spill's own
     colour) and the tails (92°). The pot heads for a temperature set by the flame; at a boiling point it holds
     while that fraction boils off, and climbs as the fraction runs out (`D`). You switch the receiver between
     slops and the draught. A fierce flame is quicker but smears the fractions together, and above about 80%
     the pot froths up and **boils over** (a small scald, 4% of max HP, soot, the flame out for two seconds and
     slops in your receiver: the user wanted the mishaps fun). Score from how much of the heart you kept and
     how pure (`distilScore`). Easy shades the three bands on the thermometer and tells you when to switch.
- **The grade** (`GRADES`): the two scores' mean; 85+ a **Greater draught** (50% HP), 62+ a **Healing
  draught** (the old potion, 30%), 40+ a **Lesser draught** (15%); below that, or either station under 20, a
  **muddled mixture** of that spill (`muddle_<element>` in `ITEMS`), and abandoning a brew gives one too. Each
  brew passes 90 game minutes.
- **Unweaving a muddle** (the user's idea, December 2026: you should have to crystallise the slurry back into
  quintessence; it used to be a dispel cast): the bench runs the crystallisation station alone
  (`ExploreLab.brew(api, {unweave:true, elem, yield})`, `unweaveIntro` / `finishUnweave`): the muddle is
  dissolved hot and the quintessence crystallised back out. A score of `UNWEAVE_PASS` (40) or better gives
  back the 2 spill; less, or abandoning, leaves the muddle as it was, and Try again goes straight back in.
  Each try passes 40 game minutes (`UNWEAVE_MIN`).
- **Three strengths on a belt:** `ITEMS` carry `heal`; a fight's belt (`beltSeat` → `heals`, `beltUp` in
  `js/game.js`) drinks the strongest first, and `onDrink(heal)` takes that one off.
- Tuned with a bot playing the alembic (a steady 60% flame, cut on the climb: about 87; collecting everything:
  about 26; a fierce 78%: 50–75).
- Water and Earth brew **remedies** (see "As built: remedies").
- Not yet: licences and brewing elsewhere. (Rare herbs are built: see "As built: rare herbs".)

### As built: the stations (December 2026)

The user's ideas round had six stations and only titration and distillation were built at first; the user asked
for the rest. Every brew now goes through **three stations**, chosen by what it makes (`RECIPES` in
`js/explore_lab.js`, `planOf`), each scoring 0–100; the grade is the three scores' mean (`gradeOf`, any one under
20 is a muddle). The runner: `STARTS[k]` sets a station up, `UPDATES[k]` / `DRAWS[k]` run it each frame,
`stationDone(k, score, row, line)` records it and offers the next (`nextStation`), and `finish` builds the result
table from `S.rows`.

| Brew | Stations |
|---|---|
| Healing draught (Fire, Air, Lightning, Ice, Arcane, Dark) | the balance → the water bath → titration |
| Remedy (Water, Earth) | the flame assay → the water bath → the alembic |
| Elixir (any spill) | titration → the alembic → crystallisation |

- **The flame assay** (`FLAME`, `ASSAY`, `assayGrains`, `assayMark`): every spill carries a salt that colours a
  flame its own way (Fire strontium scarlet, Air sodium yellow, Lightning barium apple green, Arcane potassium
  lilac, Water copper blue-green, Earth calcium brick red, Ice caesium blue-violet, Dark lithium crimson). Three
  grains held in a spirit lamp's flame, at least one pure and one cut; a cut grain flickers now and then with the
  other spill's colour (Easy often and long, Hard rarely and briefly). Easy says Pure or Cut; Normal and Hard also
  name what it's cut with from three offered (Hard's chart gives colour words only, no swatches). Right 1, cut
  but the wrong spill 0.6.
- **The balance** (`HERBS`, `WEIGH`, `weighScore`): a draught tempers its spill with a herb by weight: feverfew
  2 : 3 (Fire, Lightning), mint 1 : 2 (Air, Ice), comfrey 3 : 4 (Arcane, Dark), against 12–24 g of spill. Put brass
  weights (10, 5, 2, 2, 1, ½ g) on one pan, add the herb to the other (hold, a pinch, a pinch out) until the beam
  lies level; the needle reads the difference (full tilt at 3 g). Easy puts the weights on for you, Normal gives
  the grams wanted, Hard only the ratio and the spill's weight. 100 within 0.3 g, then 12 a further 0.3 g.
- **The water bath** (`HEAT`, `heatStep`, `heatScore`): an exothermic reaction, twice as fast every 7°, that
  heats itself as it goes (so early on, past about 70°, it runs away; late, it needs the bellows). Hold the
  bellows or the cold water to keep it at 70–80°. Over 85° it scorches (costs points), at 100° it foams over
  (a 4% scald, back to 60°, some lost). 45 s at most; scored on how far it reacted. Easy shades the band and the
  scorch, Normal only the scorch, both show how far it's reacted; Hard shows the thermometer and the liquor's
  colour. Bots: holding 73–77° about 100, careless (never cooling) about 64, bellows only 0, too cool (62–65°)
  about 54.
- **Crystallisation** (`CRYST`, `crystStep`, `crystSeed`, `crystScore`): the liquor saturates at about 70°;
  cooling past that it goes supersaturated and crashes out in many small cloudy crystals (`crashN`, more the
  faster it cools) unless a **seed crystal** (3 to try; one dropped in too warm just melts) gives it a couple to
  grow on; slow cooling keeps them clean (impurity grows with the cooling rate squared), and the ice at the end
  brings the last out. A slider sets the bath from warm sand (55°) to ice (0°). 50 s, then Fizzwick filters it.
  Score from yield × purity². Bots: seed at 69° on a moderate bath then ice about 98, no seed about 48, straight
  onto ice about 16.
- **Herbs** (`HERB_ITEMS` in `js/explore.js`, items `herb_<feverfew|mint|comfrey>`, a drawn icon): a draught takes
  one bunch of its herb (`HERB_OF` in Fizzwick's bench, `js/explore_folk.js`; without it the draught is greyed
  out). Fizzwick gives two of each the first time you open the bench (`quests.wren.herbGift`); Mother Agathe
  sells them at 4 pennies a bunch (`herbStall`, `HERB_PRICE`). Remedies and elixirs need no herb.
- A brew now takes about 2½–3½ minutes.

### As built: rare herbs (December 2026)

Found, never sold: a reason to brew yourself, since nobody buys your brews. Not a little explorer's (he doesn't
brew).

- **Four herbs, one in each corner of the map** (`RARE_HERBS` in `js/explore.js`, items `herb_<id>`, `rare` on
  the item, the same drawn bunch icon as the common herbs):

  | Herb | Where it grows | In a brew |
  |------|----------------|-----------|
  | Silverleaf | the Physic Garden, Wrenford | steadies the hand: a brew that would muddle comes out a Lesser one |
  | Deepcap | the worm beds' spoil, Anvilmoot | one bottle more |
  | Elfsorrel | by the Healing House, Elfhome | an antidote as well |
  | Woundbloom | the Rim of the Wound, in all eight inner districts | a strength stronger (Lesser → Healing → Greater); a Greater brew or an elixir gets a bottle more |

- **Gathering:** a map piece with lore `herb:<id>` (placed by `tools/mapgen/wrenford.js`, `anvilmoot.js`,
  `elfhome.js`, and `inner.js` by the street under the Rim, nearest the Last Gate, last of everything so nothing
  else on the map moves, with a violet glow at night). Inspecting it offers Pick a sprig (`gatherHerb`); it grows
  back in `RARE_REGROW` (3) game days, counted at dawn (`quests.herbs[id]` = the day it was picked).
- **At the bench:** after you choose what to brew, Fizzwick offers any rare herb you carry (`brewWith` →
  `brewNow` in `js/explore_folk.js`, `api.rareHerbs()`), or "just as it is". It goes in as `o.rare` and is used up
  whatever comes of the brew; `RARE_UP` and `finish` in `js/explore_lab.js` apply it, and Fizzwick adds a line
  saying what it did (`finish.rare.<id>` in `dialogue/laboratory.md`; silverleaf's only when it saved a muddle).
  Only one rare herb a brew. Abandoning a brew gets nothing from it.
- **Art:** the deepcap is the Delve's `dvDeepcaps`; silverleaf, elfsorrel and woundbloom are stand-ins (the
  flowering bush and Elfhome's fern) until sheet 58 (`docs/art-prompts.md`, "Rare herbs"; `js/placeholders.js`).
- **Test hook:** `ExploreLab._finish(scores)` ends the brew under way with chosen station scores.

### What each spill brews

| Spill | Healing brew | Elixir |
|---|---|---|
| Fire (cinderglass) | Draught of Vigour | **Ember Tonic**: your strikes +20% for a fight |
| Water | Remedy | **Tideward Oil**: start a fight with a Water ward (25) |
| Earth | Remedy (Greater cures a deep wound) | **Stoneskin**: start a fight with Steelhide on, no upkeep |
| Air | Draught of Vigour | **Fleetfoot**: walk faster for 2 h; running from a road fight 35% → 60% |
| Lightning | | **Wakefulness**: 6 h off tiredness, then a crash (2 h added later) |
| Ice | | **Frost Tonic**: resist Fire (and blows?) for a fight |
| Arcane | | **Mana Draught**: +4 mana, in a fight as your turn |
| Dark (nightglass) | | **Shade Elixir**: Invisibility (below) |

## 4. Elixirs

Bought (a few, from the right dealer) or brewed. Most are drunk **before** a fight and last for the next one, or
a set time; a few are drunk **in** a fight as your turn. Each uses an effect the duel engine already has:

- **Invisibility (Shade Elixir).** On the map, for 1 game hour (40 s): Echoes and crews don't see you
  (`sight` ignores you) unless you walk into them; townsfolk look straight through you, which could open a
  stealth quest or two. In a fight: Vanish for 2 rounds (the engine's Vanish: strikes and curses miss you, a
  strike of your own reveals you).
- **Mana Draught:** +4 mana, as your turn.
- **Ember Tonic, Frost Tonic:** a buff (`empower` / `resist`) for the next fight; a Dispel can strip it.
- **Tideward Oil, Stoneskin:** start the next fight with a ward or a skin.
- **Wakefulness:** tiredness pushed back, paid for later.
- **Fleetfoot:** faster walking and better odds running on the road.

### As built: elixirs (December 2026)

Eight, one per spill (`ELIXIRS` in `js/explore.js`, items with `elixir:true`; `ELIXIR_OF` maps a spill to its
elixir). Brewed at the Laboratory bench (Fizzwick asks which brew: the healing one or the spill's elixir;
`recipeFor` / `brewWith` in `js/explore_folk.js`, `elixir` passed to `ExploreLab.brew`): any passing grade gives
one bottle, a Greater grade two (`ELIXIR_GREATER`), a fail a muddle as before. Quarle in Gilden sells four
(`APOTHECARY_ELIXIRS`: Mana Draught 14s, Frost Tonic 12s, Ember Tonic 15s, Fleetfoot 9s). Drunk from the
satchel's item card ("Drink it before the fight" / "Drink it now"); what's working shows as violet chips under
your HP (`elixirChips`). Saved as `primed` and `elixirFx`.

| Elixir | Spill | When | Effect |
|---|---|---|---|
| Ember Tonic | Fire | next fight | strikes ×1.2 (`ember` buff, read in `strikePrep`; dispellable) |
| Frost Tonic | Ice | next fight | resist Fire 35% (`resist` with `elem`, so only Fire) |
| Tideward Oil | Water | next fight | a Water ward of 25 |
| Stoneskin | Earth | next fight | a skin soaking 20 blows, no upkeep |
| Mana Draught | Arcane | in a fight, on a belt | a Guard and +4 mana (`MANA_DRAUGHT`) |
| Wakefulness | Lightning | now, 6 h | 6 hours of waking taken off; when it wears off, 2 hours put back |
| Fleetfoot | Air | now, 2 h | walk ×1.35 (`FLEET_SPEED`); running on the road 60% (`ROAD.runFleet`) |
| Shade Elixir | Dark | now, 1 h | Echoes and crews see you at a quarter of their range (indoors they still charge); a fight started while it's on opens with Vanish for 2 rounds |

- **Fight elixirs** are primed: one of each at a time, all used up when the next fight starts (`elixirSeat` →
  the seat's `elixirs`, applied by `applyElixirs` in `newState`, `ELIXIR_FX`). Not in spars or a little
  explorer's fights (seats that don't carry).
- **The Mana Draught** works like a potion on a belt: a Mana button on the battle screen (`#bel-mana`) and
  the battlescape panel; a companion's AI drinks one below 3 mana when it isn't hurt (`beltDrinkPick`).
- **Timed ones** count down on game minutes awake or asleep (`elixirTick`, from `passAwake` and `sleep`).
- Not yet: dealer stock limits, townsfolk looking through a shaded wizard, a stealth quest.
- **Clearsight** (Arcane + a rare herb, later): the world map's fog lifts a little round you, or hidden things
  in rooms glint. For Aurelia's line of quests, perhaps.

## 5. Poisons

Sold only by the smugglers (and later the Gilden back streets); brewing them needs the licence and a rare herb,
and a Proctor who finds them on you fines you (an idea).

- **Blade Venom:** coats a blade or arrows for a fight (never drunk, and never a staff, fists or a hammer: the
  user's rule): the bearer's Attacks (and a blade's Grapples) leave a bleed (a physical DoT, like
  Blood in the Water's: 3 a round for 2 rounds, `dot` with `dmgKind:'physical'`).
- **Thrown Vial:** a curse thrown as your turn, no minigame: Weakness (their strikes −25% for 3 rounds) or
  Sleep-sap (a chance they lose their next pick). It hurts like a curse but isn't magic: no Cleanse or
  Dispel clears it (the user's rule: else what's an antidote for?), only time.
- **On you:** highwaymen, goblins and the Varg could poison their blades (a road threat's trait), and a
  poisoned wound outlasts the fight as a **lasting ailment**: it stops natural mending and slowly drains HP
  until an **antidote** (cheap, Marda and Agathe stock it) or a Greater Remedy. The satchel shows it.
- Not for little explorers: `isKid()` sees only the healing potions, no poisons, no ailments.

### As built: poisons and antidotes (December 2026)

| Thing | Who sells it | Price | What it does |
|---|---|---|---|
| Blade Venom (`bladeVenom`) | Captain Crake, Gilden's quay (2, every 5 days) | 10s | Coated on a companion's blade or arrows from the satchel (`coat`, `invCoat` / `coatButtons`, `a.venom` on their party entry, given to their seat as the elixir `venom` by `coatedSeat`): for their next fight every Attack of theirs that lands bleeds 3 a round for 2 rounds (physical), and a blade's Grapple too. Venom on steel is gear, not a buff, so no dispel strips it. Your own wizard can't use it (a staff takes no venom) |
| Vial of Weakness (`vialWeak`) | Crake (2) | 8s | On a belt; thrown as your turn at a foe in reach (bow range on the battlescape), no minigame: their strikes and blows ×0.75 for 3 rounds |
| Vial of Sleep-sap (`vialSap`) | Crake (1) | 8s | On a belt, thrown the same way: half the time they nod off and lose their next pick (lasts 2 rounds if it doesn't bite) |
| Antidote (`antidote`) | Mother Agathe (3, every 2 days), Quarle (3), Old Marda at the Gleaners' Rest (2, every 3 days) | 9d / 1s / 1s | Cures a poisoned wound, yours or a companion's |

- **No spell cures poison** (the user's rule: else what's the point of an antidote?): the venom's bleed and both
  vials are curses with `poison` on them, which `cursesOf` leaves out, so Cleanse, Purge, Clemency's Tide, the
  AI's cleanse picks and Survival's breather never clear them, and Eldrin's Ward doesn't keep them off. They
  run out in their rounds; the lasting poisoned wound needs an antidote, a Greater Remedy or a healer.
- **Only an edge takes venom** (the user's rule): `phys.edge` in `fighters.json`, `'blade'` (swords, axes, spears,
  goblins' knives: soldier, halberdier, knight, goblin, the orcs, the Tuskhold warriors and spears, the Stillmark
  captain, the Xangar berserker and champion) or `'arrow'` (archer, elf Talon, Tuskhold hunter, Stillmark
  crossbow, deep bolter; bolts count). Not a wizard, a staff, fists, a hammer, a trident or claws.
  `edgeOf` in `js/game.js`, `edgeOfAlly` in `js/explore.js`. An old save with venom primed on the hero gets the
  bottle back.
- **Engine** (`js/game.js`, "Poisons", `POISON` / `VIALS`): `venomHit` after a landed Attack, or a Grapple with a
  blade (the seat has an edge, and a `venom` buff or `venom` on its cfg); a vial is an Attack in form (`vialPick`: `act:'attack'`,
  `vial`), so it's free and aimed, and `executeAction` hands it to `throwVial`; `weak` is read in `strikePrep`,
  `sap` in `payForAction` (outcome `sapped`, "💤 Nods off"). Both are curses, so Cleanse and dispels clear them.
  Buttons: `#bel-vial-weak` / `#bel-vial-sap` on the battle screen, Weakness / Sleep-sap on the battlescape
  panel (`reachOf` gives a vial `BOW_R`). Companions carry vials on their belts but their AI never throws them.
- **Poisoned foes:** goblins on the roads always, a highwayman leader 40% of the time (`ROAD.venomRobbers`;
  `venom` on the foe, copied to its cfg by `exploreFighterCfg`).
- **A poisoned wound** (`POISONED` in `js/explore.js`): a venom bleed landing on a seat that carries
  `onPoison` (you and companions, in fights whose wounds carry) marks them poisoned (`poisoned[key]`,
  `a.poison`; saved). It stops a night's sleep mending them and drains 2% of max HP an hour, awake or asleep,
  never below 1 (`poisonTick`). Cured by an antidote (the satchel's item card: Drink it / a companion drinks
  it, `invCure`), a Greater Remedy (`cures`) or a healer (`restFull`); the healers offer to heal a poisoned
  party. ☠ Poisoned chips on the Party tab.
- Not built: brewing poisons (they'd need the licence and a rare herb), the smugglers in the Undercroft, a
  Proctor's fine, companions' AI throwing vials. A little explorer never meets venom (his fights don't carry,
  and his roads have no fights) and nobody sells him poisons.

## 6. Build order

1. Day counter (`day` in the save); dealers' stock that refills; the innkeepers, honesty boxes and pedlars stop
   selling; prices up; rewards trimmed. The old potion becomes the Draught of Vigour.
2. Vigour (temporary HP for one fight, drunk in a fight as your turn) and remedies (mending over hours; a
   second thrown up); the three strengths; belts of 4 for you and each companion, the shared backpack, and the
   Baldur's Gate-style inventory screen; companions drinking from their belts in a fight.
3. Elixirs (built, see "As built: elixirs") that are bought: Mana Draught, Invisibility, the tonics and oils; Wakefulness, Fleetfoot.
4. Poisons and ailments (Blade Venom, the vial, poisoned road foes, antidotes). Built, see "As built: poisons and antidotes".
5. Brewing: herbs, recipes, Fizzwick's practical and licence, the alembic, the minigame. (Selling brews was
   dropped: see "No selling your brews" in section 3.)
6. Art: potion bottles per kind for the satchel (`docs/art-prompts.md`), an alembic piece, herb bundles.

## Carrying (decided)

Two places: a **belt of 4** potions you can reach in a fight, and the **backpack**, which holds far more but
can't be reached mid-fight. In a fight you can drink from the belt as your turn; only vigour helps then, as
remedies take hours.

- **Everyone has a belt** (the user): you and each companion (wizard allies, rescued gleaners, Sylvara, Durin,
  Wil / Nell…), 4 slots each, kept in the save per person (`belt` on the hero and on each entry in `allies`).
- **One backpack for the party**, shared (the satchel's Pack): belts are filled from it and emptied into it.
  (An assumption: say if each companion should have a pack of their own, as in Baldur's Gate.)
- A companion drinks from **their own belt** in a fight: the team AI (`supportPick` in `js/field_battle.js`)
  has them drink vigour when low and nobody can heal them, as their turn. A companion who falls keeps their
  belt; one who dies for good drops it into the backpack (an idea).
- On the battle screen and in field battles your belt shows as 4 slots by the wheel's buttons: tap one to
  drink, which is your pick for the round (no minigame, like an Action).

## The inventory screen (built, December 2026)

The user's idea: an inventory screen **laid out like Baldur's Gate's** (the 1998 game): a party screen with a
paper doll in the middle. Our own art and names; only the layout is borrowed. The satchel has three tabs (the
user's split, so each has room, on a phone above all): **Party** (`renderInventory` in `js/explore.js`: the
party, the chosen person's figure, gear and belt), **Backpack** (`renderPack`: the shared backpack, purse and
spill) and **Journal**. The mockups the user saw were made from the game's art; the built screen follows them.

```
Party                                                   Backpack
┌─────────────────────────────────────────┬──────┐      ┌────────────────────────────────┐
│ NAME, title   HP ▬▬▬▬▬▬  Weary          │ [you]│      │ BACKPACK   shared by the party │
│ ┌staff┐                  ┌amulet┐       │ [Syl]│      │ [▣5][ ][ ][ ][ ][ ][ ][ ]      │
│ ┌robes┐    the figure    ┌charm ┐       │ [Pell│      │ [ ][ ][ ][ ][ ][ ][ ][ ]       │
│ ┌ring ┐                  ┌famil.┐       │      │      │ (card: onto your / Sylvara's / │
│ BELT    [▣] [▣] [ ] [ ]                 │      │      │  Pell's belt, drink it)        │
│ (the picked-up item's card)             │      │      │ purse · spill on one line      │
└─────────────────────────────────────────┴──────┘      └────────────────────────────────┘
(on a phone the faces run along the top)
```

- **The party** (you and up to two companions): faces down the right on a wide screen, in a row along the
  top on a phone, an HP bar under each. Tap one to see their figure and belt.
- **The doll** is the person's own figure (your painted sprite, a companion's battle sprite; an old
  spritesheet shows the face). Staff (wood and topper, with the topper's picture) and Robes (colour and trim)
  are filled in for your own wizard; Ring, Amulet, Charm and Familiar are dashed frames, for later (nothing is
  promised). Change look and the Spell book are under your own figure; Send home under a companion's.
- **The belt**: 4 slots under the figure, one item each. **The backpack**: 16 slots, the party's one
  (no encumbrance, the user's rule; it never fills: a 17th kind would get a slot of its own), a kind stacks
  with its count in the corner. The purse sits under it, and the spill is one line of eight crystals with
  their counts, the ones you have none of faded (the user found the old block of spill took too much room).
- **Moving things** is tap-tap: tap an item to pick it up (it glows, and its card says what it is), then tap
  another slot to move it there. On Party, tapping an empty belt slot fills it from the backpack, and a belt
  item's card has Drink it now / Into the backpack. The Backpack tab shows the party's faces too (the user's
  idea), each with four pips for their belt: pick a draught up, tap **Onto a belt…** and the faces glow; tap
  one to put it on their belt (the stack stays in hand for the next face). A face tapped with nothing in hand
  opens them on the Party tab. A belt slot takes one from a stack. Drinking outside a fight heals whoever you're
  looking at for good. Dragging, and ailment icons by the HP bar, come with the potions that need them.
- **In a fight** (`BELT` in `js/game.js`): a seat whose wounds carry has its belt's draughts. Drinking is
  the round's pick, a Guard and a drink (the Hallowmark potion's mechanics), mending 30% of max HP, which in
  such a fight is temporary healing like any. You drink with the 🧪 **Drink** button (the battle screen's
  action bar and the battlescape's panel, with how many are left); a companion's AI drinks below 45% HP, 80%
  of the time (`beltDrinkPick`). The engine tells Explore each time (`onDrink`), so it comes off that belt
  even if the fight is broken off. A companion who falls or is sent home leaves their belt in the backpack.
- Old saves: their potion count goes into the backpack, the first four onto your belt.
- Opened as the satchel was: 🎒, the carry chip, or I.

## Open questions

1. ~~Pounds, shillings and pence instead of gold?~~ Done on main: crowns, shillings and pennies (`js/money.js`).
2. ~~Vigour ebbing by the clock or by fights?~~ Neither: vigour lasts a single battle.
3. ~~Two remedies at once?~~ The second makes you sick: you throw it up and it's wasted.
4. ~~A brewing minigame?~~ Yes.
5. ~~Drinking in a fight?~~ Yes, as your turn, but only vigour helps; remedies take too long.
6. ~~How many potions?~~ A belt of 4 for use in a fight, for you and each companion; the backpack carries
   much more.
7. ~~One shared backpack, or one each?~~ One shared backpack, with no encumbrance (the user doesn't want
   encumbrance). Mockups of the screen were made from the game's art (not kept in the repo).

## Field dressings (built)

The user's: a cheap restorative for between fights, so potions keep their job in fights. A dressing (4–5
pennies, sold in threes by Mother Agathe, Quarle and the wayside inns) mends a flat 5 HP for anyone, you, a
companion or a companion's guard, from their page in the satchel, never in a fight. It only reaches fresh wounds:
once someone is dressed, a second dressing does nothing for what they'd already lost until they rest, but wounds
taken after it can be dressed. Code: `DRESSING`, `dressPerson`, `dressBtn` in `js/explore.js`.
