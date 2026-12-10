# Companion growth: learning spells

A plan (December 2026), not built. It sits alongside `docs/companions-design.md`, which covers who your companions
are, the party, homes, Lead or Trust and banter; this doc is only how they get better. **Open questions are marked
❓** with a suggested answer.

**The user's brief:** companions level up by learning new spells, and those have to be learnt. They earn XP from
quests and battles; at a certain point they're ready to learn a new spell, from an NPC or self-taught. Either way
they leave the party to learn it, which takes a stretch of in-game time, then rejoin with the spell in their spell
book. Spells get more reliable the more they're cast or trained. They're better at their preferred elements.
Companions can teach each other, but both have to leave to do it. And the starting roster's abilities are trimmed
so there's more to learn: **a companion starts knowing a couple of elements and one ability, and learns the rest.**

## What's built already (companions step 4)

- **Levels from wins:** `COMPANION_WINS` (Veteran 3, Elite 8, Champion 15 fights won together), `growAllies` in
  `js/explore.js`. A level adds HP like a fighter's (`grow` on the seat). Hirelings don't level.
- **A led companion's reliability:** `LEAD` in `js/field_battle.js`: inner 92%, middle 80%, outer 64%, +5% a level,
  at most 98% (`leadRoll`); a miss tries the ring below (Partly woven), then fizzles. A trusted companion's casts
  don't roll.
- **What a wizard knows:** the hero's `known` (`{glyphs, elems, cats, rings, skin}`, "What a made wizard knows" in
  `js/game.js`) already gates elements, categories, rings, the hide, Cleanse and Seal on the wheel and for the AI.
  Wil / Nell use it too (`allyKnown` / `partnerKnown` in `js/explore_year.js`, mirroring yours). Signatures aren't
  gated by it yet: they'd need a `sigs` list.

## Is it game breaking?

No, as long as these hold:
- **Explore only.** The roster in `characters.json` and the duel balance never change: growth lives on the
  companion's entry in the Explore save, put on their character entry as `known` the way `applyMagic` does for
  the hero. Duels, the sim and the ±8% target don't see it.
- **A spell takes a sector.** Every ability sits in a sector of its wheel in place of a plain spell (the loadout
  rule), so a new ability is a choice of what to give up, not pure added power.
- **Upkeep and mana** already cap how much a companion can keep up at once.
- **Time away is the price.** Two companion slots, a clock that runs, homes you walk to: a companion off studying
  is a real gap in the party (hirelings fill it).
- **Signatures stay their own** (below), so companions don't blur into one another.
- **Growth slows.** Each lesson costs more XP than the last, so the late game isn't a party of Champions who know
  everything.

## Starting kits (the trim)

A companion joins knowing **two elements** (all three categories in them, inner and middle rings) and **one
ability**. Everything else is learnt. Their bans stay bans: a barred element is never learnt.

| Companion | Starts with | Learns later | Never |
|---|---|---|---|
| **Sylvara** | Earth and Air; **Regen** (heal) | Water, Ice, Lightning, Arcane; Entangle, Vine Whip; Oakhide; Cleanse; outer rings | Fire, Dark |
| **Durin** | Earth and Fire ❓ (the forge; Water and Ice are his other choices); **Bedrock** ❓ (or Stonehide, his hide) | Water, Ice, Arcane, Dark; Rockfall, Stonesoul; Stonehide; Cleanse; outer rings | Lightning, Air |
| **Wil / Nell** | what they knew at the Year's finale (their element is your barred one) | from then on they grow by this system instead of mirroring you; a signature of their own later ❓ (none exists yet: a design job) | their own barred element (your home one) |
| **Mainland companions** | the same rule: two elements, one ability | as above | their bans |

- ❓ **Common abilities** (the hide, Cleanse, Seal): suggested learnt like anything else, except where the hide *is*
  the character and is their one ability. Seal Ward comes free with any Protection element (it's how wards work,
  not a spell to learn).
- ❓ **Saves where a companion has already joined:** keep what they know now (taking spells away would feel like a
  punishment) and give them their XP for the fights already won.

## XP and readiness

- **XP from:** quests (the most: 40–150 by size), story deeds (`deeds`: 50), won fights (10, +5 a foe level above
  theirs; nothing for a fight far beneath them). ❓ Numbers to tune.
- **Ready to learn:** when a companion's unspent XP reaches the next lesson's cost, they say so (a line when you
  talk to them, a mark in the satchel's Party tab). Lesson costs rise: 100, 150, 200, 250, … ❓
- **Levels follow lessons:** Veteran after 2 lessons, Elite after 4, Champion after 7 (`SURVIVAL_LEVELS`, the HP
  boost as now). This replaces `COMPANION_WINS`; wins become XP.
- Spending is the player's choice: XP can be saved for a dearer lesson.

## What a lesson can be

| Lesson | XP | Notes |
|---|---|---|
| A new element (its glyph set, all three categories, inner and middle rings) | 1 lesson | in their preferred elements, quicker to learn (below) |
| The outer ring of an element they know | ½ a lesson ❓ | short; self-taught is fine |
| One of their own signature abilities | 1 lesson | only their own three |
| A common ability (hide, Cleanse) | 1 lesson | |
| **Training** an ability they know (reliability) | no XP | costs only time; see Reliability |

## How they learn

A companion who's ready leaves the party to learn and is gone for some in-game days (a day is `DAY_MS`, 16 minutes
of play). While away they're listed in the satchel as "Studying at …, back in n days"; when they're done they wait
there (like a companion sent home) and you walk there to collect them. ❓ Calling one back early: allowed, but the
lesson's lost (the XP isn't).

- **From a teacher (an NPC):** costs money and time (2–3 days ❓), any element they're allowed. Teachers are places
  to visit and quest hooks: the Wrenford lecturers for elements (Professor Thorley's lecture list), Weizan for outer
  rings, Essyllt at Elfhome's Healing House for healing, a runesmith at Anvilmoot for Stonehide, Fizzwick for
  Cleanse. Prices in shillings to a crown or two.
- **Self-taught:** free but slower (5–6 days ❓), and only their preferred elements and their own abilities. They
  go home to do it.
- **From each other:** both companions leave (the party may be you alone, with hirelings, for a while); 3–4 days
  ❓. The teacher must know it. Only elements, outer rings and common abilities: **signatures are never taught**
  (Sylvara can't give Durin Regen). ❓ Or a taught signature arrives one ring weaker until trained; suggested no,
  to keep each companion distinct.
- **Hirelings never learn.** Gleaners and the lent badger stay as they are.

## Reliability

Built on the step 4 odds, but split three ways:
- **Level:** +3% a level (was +5%), so level alone stays useful but isn't everything.
- **Preferred elements:** each companion has one or two (Sylvara Earth and Air, Durin Earth). +8% in them, −5% in
  anything else ❓. They also learn their preferred elements faster.
- **Mastery of each spell** (shown as pips on the spell book): Fresh −10%, Practised 0, Drilled +5%, Mastered
  +10%. A new spell starts Fresh.
  - **By use:** casts in fights that count (won, and foes at their level or above) move a spell from Fresh to
    Practised and on to Drilled. Spamming weak foes gives nothing.
  - **By training:** days spent at home drilling (no XP, like a short lesson) move it on, and only training reaches
    Mastered.
- ❓ **Trusted companions:** today only a led companion's casts roll. Suggested: trusted ones roll too, at the same
  odds, so leading isn't the worse choice and growth shows whichever way you play.

## Build order

1. **Known magic for companions:** a `known` on Sylvara's and Durin's companion entries (with a `sigs` list, which
   `js/game.js` learns to gate), starting kits, older saves kept as they are.
2. **XP and readiness:** XP from quests, deeds and fights; lessons and their costs; levels from lessons.
3. **Learning away:** teachers, self-teaching, studying and collecting, the satchel's status.
4. **Teaching each other.**
5. **Reliability:** preferred elements, mastery by use and training, trusted companions rolling too.

## As built

Nothing yet.
