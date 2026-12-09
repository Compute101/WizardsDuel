# Potions, elixirs and poisons (design, not built)

The user's brief (December 2026): potions are too easy to come by and too cheap, and one day you should be able
to make them yourself. Dealers keep a **limited stock that refills**. Two kinds of healing: **temporary** healing,
like Mary's heal in a duel, which can last more than one fight and winds down over about an hour, and
**restorative** healing, which is permanent but takes hours of game time to work, so you can't drink one in or
after a fight and expect it to save you. Room for lesser and greater potions, elixirs with interesting effects
(invisibility and such) and poisons.

Nothing here is built. Numbers are first guesses, to be tuned.

---

## What there is now

- One potion: drink it from the satchel, +30% of max HP at once (`POTION_HEAL`). It can't be drunk in a fight.
  (Only Hallowmark's soldiers drink in battle, through their gear: `HALLOW_GEAR`, `action.potion` in
  `js/game.js`.)
- Bought for 8–10 gold from Widow Coyle, Master Orme, shop honesty boxes, Marda, the wayside innkeepers and road
  pedlars; distilled by Fizzwick (2 spill) and the Lamplighter (2 nightglass); handed out freely (the Year alone
  gives about 15).
- **How wounds already work** matters here: in an Explore fight you keep the *lowest* HP you fell to
  (`exploreFight.low`), so healing in battle only buys time. An inn's bed heals you to full; a camp to 60%.

## Time in the game

A game day is 16 minutes of play (`DAY_MS`), so **one game hour is 40 seconds of real walking**, and a fight
adds 20 game minutes. "Winds down over an hour" would be under a minute of walking: about one fight and a
stroll. So the timers below are given in game hours *and* what they feel like in play. There's no day counter
yet (`clock` is minutes since midnight); stock that refills needs one (`day` in the save, counted up at
midnight).

## Currency

Everything is in **gold** at the moment; nothing in the game or the docs uses pounds, shillings and pence (a
smugglers' ledger mentions "crowns" once). If £sd is wanted, it's a separate change worth doing before prices
spread further. A suggestion, keeping the old numbers' feel:

| Coin | Worth | Where it'd show |
|---|---|---|
| **Pound** (a sovereign, gold) | 20 shillings | big sums: a horse, a charter's pay, a house's gift |
| **Shilling** (silver) | 12 pence | most prices: a potion, a night's bed, a winks stake |
| **Penny** (copper) | | small things: a pie, the bridge toll, stabling |

Today's "1 gold" would become roughly 1 shilling: a horse £2, a potion 10s–20s, stabling 3s, a pie 2d.
Shown as `£2 4s 6d`. One number underneath (pence) so the code stays simple; only the display changes. (Open
question 1.)

Prices below are in today's gold.

---

## 1. Healing, two kinds

### Vigour: temporary healing

A **draught of vigour** gives temporary HP: a pale gold band over the top of your HP bar. Damage takes vigour
first. It **ebbs away on its own** (linearly) over its time, whether you're hurt or not, and goes when you
sleep. It's the potion version of a spell's heal in a duel: it keeps you standing, it doesn't mend you.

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

The time could instead ebb faster after each fight (a fight burns a third of what's left), so it's about
fights rather than minutes. (Open question 2.)

### Remedies: restorative healing

A **remedy** mends real HP, slowly: it restores its amount spread over several game hours, while you walk,
rest or travel. It doesn't work during a fight (the clock's stopped then anyway) and it can't be rushed. Drink
one after a hard fight and it'll mend you by the next town, not for the next fight. One remedy at a time; a
second drunk while one works wastes it (or waits its turn; open question 3).

| | Mends | Over (game) | In play |
|---|---|---|---|
| Lesser Remedy | 20% of max HP | 4 h | under 3 minutes of walking |
| Remedy | 40% | 6 h | a road leg, or a sleep |
| Greater Remedy | 70%, and lifts one lasting ailment (poison, a deep wound) | 8 h | a night |

Sleeping at an inn already heals to full, so remedies matter where there's no bed: on the road, in Corvanthe
(camps only mend to 60%), in the Delve and on the Front.

The HP bar would show both: a gold band for vigour (shrinking), a faint green ghost for what a remedy still
has to mend. The satchel lists what's working and for how long.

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
- **A brewing minigame** could follow the casting ones: watch the alembic's colours change in an order
  (the spill's glyphs again, tying it to the Arcana alphabet) and stop the flame at each. A slip gives a
  weaker potion, or a curdled one. (Open question 4.)
- Selling your brews: unlicensed, only to the smugglers; licensed, to dealers at a fair price.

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
- **Clearsight** (Arcane + a rare herb, later): the world map's fog lifts a little round you, or hidden things
  in rooms glint. For Aurelia's line of quests, perhaps.

## 5. Poisons

Sold only by the smugglers (and later the Gilden back streets); brewing them needs the licence and a rare herb,
and a Proctor who finds them on you fines you (an idea).

- **Blade Venom:** coats your weapon for a fight: your Attacks and Grapples leave a bleed (a physical DoT, like
  Blood in the Water's: 3 a round for 2 rounds, `dot` with `dmgKind:'physical'`).
- **Thrown Vial:** a curse thrown as your turn, no minigame: Weakness (their strikes −25% for 3 rounds) or
  Sleep-sap (a chance they lose their next pick). A Cleanse or Dispel clears it, like any curse.
- **On you:** highwaymen, goblins and the Varg could poison their blades (a road threat's trait), and a
  poisoned wound outlasts the fight as a **lasting ailment**: it stops natural mending and slowly drains HP
  until an **antidote** (cheap, Marda and Agathe stock it) or a Greater Remedy. The satchel shows it.
- Not for little explorers: `isKid()` sees only the healing potions, no poisons, no ailments.

## 6. Build order

1. Day counter (`day` in the save); dealers' stock that refills; the innkeepers, honesty boxes and pedlars stop
   selling; prices up; rewards trimmed. The old potion becomes the Draught of Vigour.
2. Vigour (temporary HP over the HP bar, ebbing; through Explore battles; drunk in a fight as your turn) and
   remedies (mending over hours); the three strengths; the satchel and HP bar showing them.
3. Elixirs that are bought: Mana Draught, Invisibility, the tonics and oils; Wakefulness, Fleetfoot.
4. Poisons and ailments (Blade Venom, the vial, poisoned road foes, antidotes).
5. Brewing: herbs, recipes, Fizzwick's practical and licence, the alembic, the minigame, selling.
6. Art: potion bottles per kind for the satchel (`docs/art-prompts.md`), an alembic piece, herb bundles.

## Open questions

1. Pounds, shillings and pence instead of gold? (Before any prices move, ideally.)
2. Vigour ebbing by the clock (an hour of game time is 40 s of walking) or by fights (a third gone each fight,
   all gone by the third)? Or both, slower?
3. Two remedies at once: wasted, or queued?
4. A brewing minigame, or brewing as a plain recipe that always works if you have the makings?
5. Can you drink in a fight at all, or only before? (Drinking costs your turn, which seems a fair price.)
6. How many potions may you carry? A belt of, say, 6 would stop hoarding.
