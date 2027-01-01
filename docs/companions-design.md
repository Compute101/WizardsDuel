# Companions

The people who travel with you. A plan (December 2026), not built beyond what "As it is now" says. The user's
prompt: you can't do much with companions at present; they're a big part of the Front Lines; perhaps the ending
you reach decides who joins you. Decided so far (the user): **Albran companions stay in Albra and the Mainland has
its own** (`docs/frontlines-design.md`, "Companions: two sets"); everyone gathers at Corvanthe in a later chapter
to go into the Wound. **Open questions are marked ❓** with a suggested answer.

**Decided (the user, December 2026):**
- Named companions **never die** (struck down, then they leave to recover at home, up to a month); hirelings can.
- The party is **you and 2 companions**, plus hirelings on the battlescape (more than three wizards on a side would
  be too strong).
- **Lead or Trust:** companions have their own AI, but you can take any of them over for the hard fights: the AI
  makes wrong calls and doesn't know your plan.
- **Malachar and Frederick** are the zeal endings' companions.
- **Regard**, in the manner of Dragon Age's approval.
- The **endings table** stands (Nettle's mother joins, not Nettle).
- **Character interactions like Baldur's Gate II's** (the user enjoyed them most there): companions talk to each
  other, not just to you (below).

## As it is now (December 2026)

- **The list:** `allies` in the Explore save, at most `MAX_ALLIES` (5, a party of six; it was 2 until December 2026, when foes began to scale with the party, `scaleFoes`: one more foe for every two allies past two, rounded up, and wizards' HP in the main game was cut to `MAIN_WIZ_HP` 0.75): `{key, name, level, hp, wizard}`.
- **Who joins:** a wounded gleaner found in a room (talk to them), **Sylvara** (the Moriquende's best ending, The
  Wood in Song), **Durin** (the Delve at a Hold of Renown or better), **Wil / Nell Ashby** (talked down in the
  Year's finale), **Thessaly Vellacourt** (at her gate in Gilden, once a great house trusts you), Rubi's **war badger** (lent at Anvilmoot, Badger-friend). A Favoured Gilden house's wizard rides
  with you on a charter, for that job only.
- **In fights:** they fight beside you, played by the AI: on the battlescape as your team (`allyUnits`, the team
  AI, your Captain's orders) and on the battle screen when seats allow. Wizards use their roster wheel (Wil / Nell
  their known magic, `allyKnown`). They keep their wounds between fights and heal when you sleep.
- **What's missing:**
  - They **aren't on the map**: they don't walk with you, and you can't talk to them.
  - ~~A companion who falls is gone for good~~ (fixed by step 1, below).
  - They never level up (`level` stays 0), have nothing to say about what you do, and have no stories of their own.
  - You can't steer them in a fight beyond the four Captain's orders.
  - The Front Lines doesn't use them at all: the campaign's squad is its own conscripts.

## The plan

### 1. Who can be a companion

Two kinds, treated differently:
- **Companions** (named, story characters: Sylvara, Durin, Wil / Nell, and the Mainland's below). **They never
  die.** A companion who falls in a fight is **struck down**: out of the fight, back on their feet at a quarter HP
  afterwards, and **Wounded** (can't fight) until you've slept a night (since changed: they go home to recover, below). ❓ Suggested: yes, never die; the user's
  Delve rule ("no disaster may ruin a game beyond recovery") points the same way.
- **Hirelings** (gleaners, conscripts, a lent badger): can die, as now. That's where the losses live.

### 2. The party

- **Size:** ❓ Suggested **3 with you** (you and 2 companions) as now, plus hirelings up to 2 more on the
  battlescape only (the battle screen has no room for them). The battlescape has no seat limit, but more than four
  on your side makes every fight easy and slow.
- **Where they wait:** a companion not in your party waits at a **home**: in Albra, the Wren's Nest in Wrenford
  (Sylvara and Durin can also be found at Elfhome and Stonedeep); on the Mainland, the camp (during the Front
  Lines) and later a safe house. Swap who walks with you there. **Send home** sends them to that home, not out of
  the game.
- **Sides of the Narrows:** each companion has `home: 'albra' | 'mainland'`. Crossing swaps the party (Albran ones
  stay at the Wren's Nest, Mainland ones wait at the camp). The satchel's Companions tab lists everyone: your
  party, then the rest with where they are.

### 3. On the map

- **They walk with you**, on your trail like a crew's followers (the crews already do this: `trail` in
  `js/explore.js`), and stand about you when you stop. Indoors they come in with you.
- **Talk to them** (tap one, or a 💬 in the satchel): a line about where you are (each has a few per place kind:
  Wrenford, the ruins, the forest, a tavern, the March), their view of the last big thing you chose, and their own
  quest when it's ready.

### 4. In fights

- They fight as now (the team AI, your Captain's orders), plus:
- ❓ **Lead them yourself** (field battles): a toggle per companion, **Trust** (the AI plays them, the default) or
  **Lead** (you move them and pick off their own wheel on their turn, after yours; their casts use Quick cast, so
  you're not doing four minigames a round). Suggested: yes; it's what the Front Lines' "Squad control" still-to-do
  asks for, and it makes their own abilities something you learn.
- **Growth:** companions rise through the levels with you (`SURVIVAL_LEVELS`: Veteran, Elite, Champion) by fights
  won together; a roster wizard's level adds HP as it does for fighters. Learning spells (XP, lessons away from the
  party, teaching each other, reliability, trimmed starting kits) is its own plan: `docs/companion-growth-design.md`.
- **Combos** (later): pairs who fight well together get a line in `aiComboPick` style (Sylvara's Oakhide on
  Durin's front line, Corra's traps where the Tuskholder draws foes).

### 4b. Lead or Trust (decided)

Every companion has the AI (`teamChoose`) and a **Lead / Trust** toggle on their card in the field battle's
panel (and **Lead all** for the whole party). A led companion's turn comes after yours each round: their move
tiles, their own wheel (their signatures and plain spells, their bans), their target on the map. A trusted one is
the team AI as now, with your Captain's orders. The toggle is remembered per companion between fights, so a player
who always leads Durin needn't set it each time. Hirelings are always AI (orders only).

### 5. Regard (Dragon Age style, decided)

Each companion has a **regard** for you, −5..5, moved by your big choices: the Front Lines' zeal and mercy, a
Gilden house you favour, the Delve's Heart, the forest year. It shows as a word (Wary / Steady / Warm / Devoted).
Warm unlocks their quest; at −5 they leave (to their home, and can be won back). Like Dragon Age, each choice
shows who noticed ("Corra approves", "Malachar disapproves") in a small line, and gifts can raise it a little
(each companion likes a kind of thing: Durin ale and ore, Sylvara seeds and herbs, Malachar trophies, Corra
anything from underground). Companions with clashing views pull against each other, so you can't please everyone:
the zeal and mercy choices on the March are where that bites.

### 5b. Character interactions (BG2 style, decided)

What the user enjoyed most in Baldur's Gate II: the companions talking among themselves. Three kinds:
- **Banter:** short exchanges between two companions (or a companion and you) that fire on their own while you
  walk: a speech bubble over each in turn on the map (like the strollers' greetings, `drawGreetings`, at a
  readable screen size), or the dialog box with both faces when it's longer. Triggered by a timer, the place
  (Durin in a mine, Sylvara in the ruins, Corra in daylight), and what's just happened (a choice, a hard fight, a
  companion struck down). Each pair has a short **thread** of 3–5 exchanges that runs in order across the game,
  so a friendship or a feud grows: Durin and Sylvara (stone and root, grudging respect), Malachar and Corra (he'd
  have hanged her), Wil / Nell and Frederick (power at any price versus a girl who saw what the Wound does), the
  Spirit-Speaker and the staff-maker (two kinds of magic nobody taught in a university).
- **Interjections:** at a story moment a companion speaks up, sometimes with a choice of their own (Corra at the
  Deepgate, Sylvara at a burning wood, Malachar telling you to finish someone). Some change the outcome.
- **Talks with you:** a companion who's Warm sometimes asks to talk at camp or an inn (their past, then their
  quest), BG2's "can we speak?".
- **Writing them:** each companion gets a voice sheet in this doc (how they speak, what they care about, what they
  never say) before any lines are written, so their lines stay in character. Data, not code: banter as lists of
  `{a, b, lines:[[who, text]…], when}` in a `js/companion_talk.js`, so writing more is just adding entries.
- **Reacting to each other's regard:** two companions with a feud may refuse to share a party at the extremes
  (BG2's fights in camp), but only after a warning exchange and never forcing one out for good.

### Voice sheets (written before the lines, December 2026)

How each companion speaks, what they care about, and what they never say. Every line in `js/explore_party.js`
and `js/companion_talk.js` should pass these.

- **Sylvara** (elf, six hundred years old): slow, plain, a little dry; images from trees, roots, seasons and birds.
  Cares about living things and patience. Never hurries, never swears, never calls anyone "love" or "mate", never
  boasts of her age (others bring it up). Teases by understatement.
- **Durin** (dwarf delver): short sentences, "aye", "wizard", grumbles that hide warmth; images from stone,
  masonry, ale and grudges. Cares about good work and settled debts. Never admits a feeling straight out
  ("Don't tell anyone"), never praises the surface, never runs down another dwarf's craft.
- **Wil / Nell Ashby** (your tutorial partner, nineteen): quick, chatty, self-mocking, Wrenford slang (pies, Mum,
  "brilliant"). Cares about Clemency, their sister in the Wound, and about people being hurt for nothing. Never
  cruel, never pompous; goes quiet, not angry, when hurt. No pronouns in their lines (Wil or Nell by your choice).
- **Thessaly Vellacourt** (the last of Gilden's fallen fourth house, young): **naughty**, on the user's
  naughty-and-nice scale a bit less than Frederick, but getting there. Cool, precise, manipulative; everything
  as a deal, a price, leverage or a debt ("I always pay my debts", "I keep a list"). She loves money and is
  scheming to bring down Ashcombe, Varenne and Quarrender and put the Vellacourt banner back over the Hill; you
  are her way into their counting-rooms. Mercy is a coin spent for nothing; cruelty for its own sake bores her.
  She treats her bodyguards Brask and Oddny badly (late wages, docked pay, wrong names, the wine for her and the
  water for them) and they grumble about it, the comedy of her banter. Never gushes, never begs, never raises
  her voice; shows a feeling by changing the subject or a short "…Since the ships." Calls you "wizard" or by
  name, Durin "my dear dwarf" when amused.
- **Malachar the Relentless** (Dominion battle-mage): clipped, cold, officer's register, "Captain"; respects
  results and contempt for softness. Never begs, never jokes warmly, never says he believes the Creed, only that
  it works.
- **Frederick the Black** (Dominion, for himself): silky, mocking, power and ambition; "Captain" with an edge.
  Never sincere about anyone but himself, until a slip; never calls himself loyal.
- **The Spirit-Speaker** (Urzog's apprentice, orc): earnest, young, a little proud; the ancestors, the furrows,
  names of fields and stones. Teases book-taught wizards and Dominion conscripts but never sneers at them, never says "orc" of herself as an insult.
- **The hold-warden** (Hollin, the truce's witness): formal, dry, soldierly; speaks for Hollin. Never threatens
  idly, never flatters.
- **Abner Quist** (the staff-maker): tired, precise, craftsman's guilt; wire, ash-wood, grips and flaws. Wants to
  unmake what he made. Never excuses himself.
- **Rue Hallam** (the hedge-witch): homely, practical, "love", herbs and poultices; Nettle first. Never grand,
  never helpless.
- **Corra** (deep dwarf trap-warden): literal, wary of the sky, dry jokes that sound like warnings; the deep
  halls, ledgers of debts, the Low Pass. Never trusts quickly, never loud.
- **Your sergeant** (a conscript made companion): a carter's plain speech, "Captain", grumbles for the squad.
  Never political.

### 6. Their own quests (later)

One short quest each, unlocked by regard: Sylvara's (the Wildwood west of the Moriquende), Durin's (the Ledger of
Grudges), Wil / Nell's (Clemency, their sister in the Wound; planned in `docs/clemency-design.md`, The Slow Way),
and the Mainland ones below. They're also the reason
everyone comes to Corvanthe at the end.

## The Front Lines: your ending decides your companion

The user's idea. Each act's ending gives you a different Mainland companion, so how you played is who walks with
you afterwards, and the zeal endings give you **Dominion** companions, harsh ones, the mercy endings their victims
or enemies. A companion from one act's ending **joins the next act's squad** as an extra seat (and stays with you
on the Mainland after the campaign).

| Ending | Companion | Who | ❓ |
|---|---|---|---|
| **Act I: The Turned Coat** (mercy 4+, you go over) | **a young Spirit-Speaker of Hollin Hold**, Urzog's apprentice | an orc shaman (a new wizard, the Tuskholders' word-of-mouth magic: Earth and Spirit; art needed). Your guide into the Tuskholds and Wyrmreach | name from `Names.orc('urth')` |
| **Act I: The Furrow Truce** (the parley) | **a hold-warden** sent with you as the truce's witness | an orc soldier companion (the `tusk_guard` fighter as a named character): steel, bone and fur | |
| **Act I: The Spirit-Speaker Goes Home** | none at once; **Urzog himself** comes to find you in Act III, once | a guest for one fight, not a companion | |
| **Act I: Hammer of the March** (chains) | **Malachar the Relentless**, who takes a liking to you | the roster wizard, as a companion: approves zeal, despises mercy | Malachar as a companion? |
| **Act II: New Chains** | **Frederick the Black**, sent from Varrow to watch you | the roster wizard; furious, serves the Creed only for the power it gives him (he uses the Dominion, it uses him because he gets results) | Frederick as a companion? |
| **Act II: The Open Gaol** | **the staff-maker**: the Stillwater prisoner whose initials were scratched under the silence staff's grip (Act II's first choice) | a new wizard who made weapons against magic for years and wants to unmake them (Dispel-heavy; art needed) | |
| **Act II: The Wardbreaker** | the staff-maker, and, if you hid Nettle, **her mother, the hedge-witch**, who came looking | two new wizards; Nettle herself is a child and stays a child (a later quest, not a fighter) | |
| **Act III: The Deep Stair** (Corra spared) | **Corra**, the deep dwarf trap-warden | a new fighter-mage: lays traps on the battlescape (the Rune Stair's `TRAPS`, for your side); loathes daylight (weaker outdoors by day?) | |
| **Act III: The Far Side** | **your sergeant**: the best surviving conscript of your squad, by name | a hireling made a companion: never dies from here on | |

Also, whatever the ending: **your sergeant** is offered at the end of any act if they survived it (the conscript
with the most skirmishes behind them), so every player leaves with someone.

On the March, `wizard` companions need: a character entry (sprite, face, HP, a wheel with three signatures, like
Urzog's `URZOG` registered at runtime), `fighters.json` entries for the fighter ones, art (prompts to
`docs/art-prompts.md`, stand-ins registered in `js/placeholders.js`), and balance with `tools/balance.html` if
they ever appear in the duel roster (suggested: they don't).

### 7. Companions' belts (built, December 2026)

Potions heal companions too. Built as the inventory screen (`docs/potions-design.md`, "The inventory screen"):
each companion has a belt of 4 draughts and the party shares one backpack (no encumbrance). In a fight a
companion drinks from their own belt when hurt (`beltDrinkPick` in `js/duel/fighters/gear.js`), and outside one you can have
them drink from the satchel. Sent home or let go, their belt goes back into the backpack; a companion struck
down keeps theirs.

## Build order

1. **Companions never die; Send home sends home.** Struck down → Wounded till a night's sleep; a `home` on each;
   the satchel lists those waiting. (Small, and fixes the worst of it now: losing Sylvara for good.)
2. **They walk with you and talk to you.** The trail, tap to talk, lines per place kind for the four Albran ones.
3. **Party and homes.** Swap at the Wren's Nest (and Elfhome, Stonedeep); the Narrows split (with the Front Lines'
   voyage).
4. **Lead or Trust** in field battles (per companion and Lead all), and growth by level.
5. **Front Lines companions by ending**, joining the next act's squad; the sergeant.
6. **Regard** with approval lines and gifts.
7. **Banter and interjections:** the talk data file, voice sheets, the first pair threads (Durin and Sylvara,
   then each new companion as they arrive).
8. Their own quests.

## As built (step 1, December 2026)

- **Who's a companion:** `COMPANIONS` in `js/explore/party/companions.js` (Sylvara, Durin, Wil / Nell as `partner`), each with its
  homes (map ids; a room of that map counts) and where they wait in words. Everyone else who joins (wounded
  gleaners, the lent war badger) is a hireling and still dies when they fall.
- **Struck down:** `allyFalls` (from `settleAllies` on the battlescape and `afterFight` on the battle screen): a
  companion stays in the party at a quarter HP (`COMPANION_UP`) and **Wounded** (`wounded` on the ally): they sit
  fights out (`fitAllies`, used by `allyUnits` and the battle screen's seats) until a night's sleep
  (`mendWounded` in `sleep`). The satchel says "Wounded: sits out fights till you've slept".
- **Send home:** a companion's button sends them to `waiting` (saved) at their home; a hireling's says **Let go**
  and they leave for good. The satchel's **Waiting for you** lists them with where; **Bring along** works when
  you're at one of their homes and the party has room. Homes: Sylvara Elfhome or Wrenford, Durin and Wil / Nell
  Wrenford (the Wren's Nest; Stonedeep has no map yet).
- **Resting heals the whole party alike** (the user's rule): a sleep brings every ally up to at least the same share
  of their HP as it brings you (an inn to full, a camp to 60%), in `sleep`.
- **Joining when the party's full** (`joinParty`, behind `addAlly`): a companion goes to wait at their home
  instead of making a third in the party.
- Tested in the browser: Sylvara and a gleaner at 1 HP in a Cindergate Echo fight (Sylvara struck down at 16 / 64
  and Wounded, the gleaner gone, Sylvara on her feet after sleeping); Durin joining a full party waits; Send home
  and Bring along in Wrenford. Test hooks `Explore._allies()`, `_waiting()`.

### Struck down: home to recover (31 December 2026, the user's rule; replaces Wounded till a night's sleep)

"If companions are downed in combat then they should leave the party to go and recover for a time from their
injuries. Like training but without levelling."

- A companion struck down (won or lost) leaves for home and is away for as long as the injury takes, **in game time
  only** (the user: harsher than the first version's 3 days, a bad injury up to a month, but no real-time wait).
  Rolled as they leave (`INJURIES`, `rollInjury`): light 4–8 days (45%), bad 10–18 (35%), grave 21–30 (20%); about
  12 days on average.
- **Potions speed it up** (`treat`): offered as each one leaves, and at their bedside. Days sooner a bottle
  (`RECOVER.potions`): Lesser draught 1, draught 2, Greater draught 4, Lesser remedy 3, Remedy 5, Greater remedy 8.
  Together they can halve the time, no more (`RECOVER.least`), so a month is never less than 15 days.
- They go once the map has been quiet for 2 seconds (`updateFallen`), so a story scene that follows the fight (Kael
  beaten, Ysbail fallen) still has them in it; until then they're `wounded` and sit any further fight out. Leaving
  is `sendHome`: to this home if you're at one of theirs, else their own; their belt goes to the backpack.
- Recovering is a `study` with `heal` on their entry, so the satchel's countdown, the save and the "go and fetch
  them" toast are the lessons'. Talk to them in bed for a line (`wounded` in `dialogue/party.md`); once mended they
  come along again at full HP, their guards too. No XP, no lesson.
- Each return to the Front Lines' camp counts as a week (`CAMP_DAYS`: the clock hardly moves there, and a month
  would otherwise outlast an act), a new act as a season. A practice bout never sends anyone home.
- Test: `node tools/qa/recover.js`.

### Hired help: sellswords at the inns (31 December 2026)

The user, on injuries of up to a month: "if you are down for weeks there aren't enough companions … we need more
companions or hired help". The injuries stay as harsh; there are people to hire instead. `js/explore_hire.js`
(`ExploreHire`, numbers in `HIRE` / `KINDS` / `INNS` at the top; words in `dialogue/hire.md`; state `quests.hire`).

- **Where:** in the taproom of every inn, once you've graduated: three each at the Wren's Nest, the Drowned Crow and
  the Salt Purse, two each at the Gleaners' Rest and the four wayside inns. A new lot every 4 game days, worked out
  from the place and the date, so it's the same however often you walk in, and there are always more.
- **Who:** bowman (8 shillings a week), swordsman 10, Varg 10, halberdier 12, wandering Talon 12, hammer of the
  holds 16, knight 25. Half are recruits; the rest Veterans (×1.4) or Elites (×2), no better than the best level among
  your companions. Four voices (gruff, cheery, sharp, green).
- **The bargain:** a week in advance. When it's up they ask, once the map is quiet; unpaid, they wait a day and go.
  Talk to them to pay early or part. The satchel says how long they're paid for.
- They're hirelings: played by the AI, never level, and **die for good**. They count toward the party of six and the
  foes' numbers like anyone else.
- Not for little explorers. Test: `node tools/qa/hire.js [inns|deal]`.
- More named companions are still to come: the ones planned are an air mage (Fly) and Ponder (Unlock).

## As built (step 2, December 2026)

- **Walking with you:** every ally (companions and hirelings alike) follows you on the map along your trail
  (`trail`, `trailAt`, `updateParty` in `js/explore/party/following.js`), `PARTY_GAP` 46 px apart, stopping when you stop and
  facing you; a Wounded one limps (an uneven bob and lean) `PARTY_LIMP` further back. They arrive beside you on a
  new map or in a room (`besideYou`), come indoors with you, and are drawn y-sorted with everything else
  (`drawAlly`: their battle sprite, a made wizard's staff glow). Hidden during scenes (a field battle draws them
  itself, a lecture seats you), on battle maps and while you sit. They walk your footprints, so they never block.
- **Talking:** tap one (`partyAt` in the map's pointerdown) or 💬 by their name in the satchel (`talkAlly`): the
  close-up camera, their face, and a line from `js/explore_party.js` (`ExploreParty.talk`). In order: how they
  are if Wounded; else the newest **deed** they haven't spoken of; else a line for the **place kind**
  (`placeKind`: wrenford, hollowmere, road (the Corvanthe Road and the wayside inns), ruins (the outer sectors),
  wound (the inner districts), drowned (the Drowned Quarter and the Sunken Harbour: Wil / Nell's sister), elfhome,
  gilden, anvilmoot, tavern (an inn or tavern room), march (the Front Lines' maps), any), with a general line now
  and then and never the same line twice running. Sylvara, Durin and Wil / Nell have their own voices; hirelings
  (gleaners, the war badger) have a few lines of their own.
- **Deeds** (`deeds` in the save, newest last, `noteDeed`; `api.deed(id)` for other files): `graduate`, `crew` (a
  warband broken), `forest_<ending>`, `mine_<0–3>` (the Delve's name by rank), `ashgrove` (the Year's finale).
  Each companion keeps `heard` and speaks of the newest unheard deed they have a line for, once. Lines only for deeds that can come after they join (Sylvara at the forest’s song, Durin at a Hold of Renown, both after Finals; so no `graduate` or `ashgrove` lines for them, nor for the lesser endings of their own games, which always come before they join).
- Tested in the browser: followers in Wrenford and Cindergate, tapping Sylvara, deed lines, place lines, a
  Wounded line. Test hooks `Explore._party()`, `_talkAlly(i)`, `_deeds()`.
- Still to do in this step: more lines per place (about 3 a kind now, up to 6), and the Front Lines' companions'
  voices when they exist.

## As built (step 3, December 2026)

- **Homes are places you walk to** (`HOMES` in `js/explore/party/companions.js`): the Wren's Nest (the inn room in Wrenford,
  type `wrenInn`), Elfhome (a few tiles off the Heart Tree spawn) and Anvilmoot (by Gate Square, standing in for
  Stonedeep until Stonedeep has a map). Each companion has a list (`COMPANIONS[key].homes`): Sylvara Elfhome or
  the Wren's Nest, Durin Anvilmoot or the Wren's Nest, Wil / Nell the Wren's Nest.
- **Where they go:** Send home (or joining a full party) sends them to the home you're standing in if it's one of
  theirs, else their first (`homeFor`); it's kept as `at` on the waiting companion (`waitAt`, `homeName`). The
  satchel's Waiting list says "At Elfhome" and so on.
- **They wait in person:** entering a home puts each companion waiting there on the map as a person
  (`placeWaiting`, an npc `comp_<key>` on a free tile, drawn like a follower standing still). Talk to them
  (`talkWaiting`): a line (their newest unheard deed, else one of their `WAITING` lines in
  `js/explore_party.js`), then **Come with me** (if there's room), **Swap: X for Y** for each companion in your
  party (the one you swap out waits here), or **Wait here for now**. A party full of hirelings says so: let one
  go first.
- **Waiting mends:** (superseded) a night's sleep used to mend everyone waiting; now they recover by the day, above.
- **Not yet:** the Narrows split (each side's companions waiting on their side) comes with the Front Lines'
  voyage; the Mainland's camp and safe house become homes then.
- Tested in the browser: a third companion waiting at the Wren's Nest, swapping there, Sending Sylvara home from
  Anvilmoot to Elfhome and finding her by the Heart Tree. Test hooks `Explore._comps()`, `_here()`,
  `_talkWaiting(key)`.

## As built (step 4, December 2026)

- **Lead or Trust** (field battles, `js/field_battle.js`): while you plan, the panel lists each companion with a
  Lead / Trust button, and Lead all / Trust all (`leadRow`, `setLead`). The choice is kept per companion between
  fights (`leading` in Explore's save, `fieldApi.setLead`). Hirelings are always AI.
- **A led companion's turn** comes after yours (`planner()`, `planFor`, `nextPlanner`): their own move tiles (not the
  tile you took, `B.planTaken`), their own wheel (`gs.turnPlayer` is their seat) and their target tapped on the map.
  The panel's header shows whose turn it is (`.fb-lead-now`). If you've fallen, you still plan your led companions.
  `commitAll(led)` then lets the AI plan everyone else.
- **No minigame for them** (`ledCast` in `js/duel/modes/explore_battle.js`, before `kidCast` in `castElemental`, `castSignature` and
  `castSkin`; answered by the `ledCast` field hook): `leadRoll` lands the ring with `LEAD.land` (inner 72%, middle
  58%, outer 42%) plus `LEAD.perLevel` (5%) a level, up to 97%; a miss rolls the ring below (Partly woven), then
  Fizzled. Quick cast always lands.
- **Growth:** companions rise through `SURVIVAL_LEVELS` by fights won together (`COMPANION_WINS`: Veteran at 3,
  Elite at 8, Champion at 15; `growAllies`, on both screens), with a toast. Level raises their HP like a fighter's
  (`grow` on the seat, read by `exploreWizardCfg`; `allyMax`), and the satchel shows the level.
- Tested in the browser (lead Sylvara, she casts and is aimed on the map, the fight ends, wins counted) and
  `tools/qa/field.js` passes.

## As built (step 5, December 2026)

- **Who each ending brings** (`ENDING_COMPS` in `js/front_lines.js`, joined in `endCampaign` → `newCompanions`,
  each with a short scene, `JOIN_TEXT`): the Turned Coat a young Spirit-Speaker of Hollin Hold (`fl_speaker`, an
  orc woman named by `Names.orc('urth')`), the Truce a hold-warden (`fl_warden`, the `tusk_guard` fighter, a
  Veteran), the Chains Malachar (`mal`), New Chains Frederick (`frederick`), the Open Gaol Abner Quist the
  staff-maker (`fl_staffmaker`; the user's art in two looks: his join scene shows him as he comes out of the
  gaol, ragged, prisoner 4173, `rescuedFace` → `fl_staffmaker_gaol.jpg`, and he travels cleaned up in a grey
  hooded cloak with a book, `fl_staffmaker`), the Wardbreaker Abner and, if Nettle was sent to Hollin, her mother Rue Hallam
  the hedge-witch (`fl_hedgewitch`), the Deep Stair Corra (`fl_corra`, the `deep_warden` fighter, a Veteran; her
  traps are left for later), the Concord your sergeant. **Spared** brings no one at once: Urzog stands with you
  as a guest in the Prefect's Reckoning (the mission's `guest`, team A, `s.act1 === 'spared'`).
- **Your sergeant** (`offerSergeant`): after any ending, once a campaign (`s.sergeant`), your best surviving
  conscript (most skirmishes, then HP) offers to walk on with you; yes takes them out of the squad and into your
  party (`fl_sergeant`, their fighter as `base`, their level). The Concord makes them your sergeant outright.
- **The new wizards** (`COMP_DEFS`) are registered at runtime like Urzog (`FL.registerCompanions`, called by
  Explore after its roster is read, so they're never yours to walk as and stay off the duel roster), with three
  signatures each that borrow existing looks (`look`, `borrowLooks`): the Spirit-Speaker Earth-Song (regen),
  Ward of the Ancestors (Arcane ward), Spirit-Boar (Earth strike); Abner Unpick (cleanse and heal), Still Hand
  (silence), Silver Wire (Arcane strike); Rue Hedge Poultice (regen), Brambles (DoT), Fever-Light (Fire strike).
  Their art stands in (Urzog, Mr Quill's and Widow Coyle's figures; `fl_*` in `js/placeholders.js`, prompts in
  `docs/art-prompts.md` 1g) and is swapped for the user's once it's there.
- **Fighter companions:** a companion record can carry `base`, the fighter it's drawn and fought as
  (`bodyKey`, `allyDef`, `allyFace`, `allyMax` in `js/explore/health/wounds.js`; a fighter's HP grows with its level through
  `fighterCfg`). Only wizard companions can be Led (`leadable` in `js/field_battle.js`); fighters are always
  trusted.
- **In the next act:** your party fights every skirmish beside the squad (`api.partyUnits` in `march`, placed on
  free tiles by you), keeps its wounds (`frontFight` settles allies), and a night in camp heals it and puts the
  Wounded back on their feet (`restParty`: `healFull` and `mendParty`).
- **The camp is their home** (`HOMES.camp`, the Dominion camp on the Tusk March): Mainland companions stay on the
  Mainland, so with a full party they wait there (`COMPANIONS[k].homes = ['camp']` from `FrontLines.COMPANIONS`).
- **Lines** for each in `js/explore_party.js` (wounded, any, the march, waiting).
- Found on the way: step 3 had deleted `mendWounded`, so sleeping threw; it's back, and mends those waiting too.

## As built (steps 6 and 7, December 2026)

- **Regard** (`js/companion_talk.js`, `CompanionTalk`; run by `js/explore.js`): `regard` in the save, companion
  key → −5..5, shown as a word (`word`: −5 Leaving, −4..−3 Bitter, −2..−1 Wary, 0..1 Steady, 2..3 Warm, 4..5
  Devoted) in the satchel's party rows, the waiting rows and a companion's talk title. Choices are tags
  (`approve(tag)` in js/explore/party/regard.js, `api.approve` for other files): the Front Lines' zeal and mercy picks
  (`noticed` in `js/front_lines.js`), every deed (`noteDeed` calls it: `crew`, `graduate`, `forest_<ending>`,
  `mine_<rank>`, `ashgrove`, and the Front Lines' endings as `fl_<ending>` from `endCampaign`), the Delve's
  Heart (`heart_<bound|sealed|slain>` in `mineEnd`) and a Gilden charter done (`gilden_<house>` in
  `finishCharter`). Who minds what is `TASTES`; only companions in your party notice, each with a toast
  ("Malachar approves. “Good. You're learning.”", lines from `REACT`, by tag or else by up / down). Clashes are
  in the tastes: Malachar and Frederick like zeal, everyone from the March's far side and the Albrans like mercy.
- **Walking out:** at −5 (`LEAVE_AT`) a companion leaves for their home with a parting line (`LEAVE`,
  `walkOut`) and sulks there (`al.sulk`): talking to them gives a `SULK` line and gift choices, and Bring along
  is off, till regard is back to −3 (`BACK_AT`), when they come round (`BACK`) and can be asked along again.
- **Gifts** (`GIFTS`: what each likes and their thanks): a potion, a piece of a liked quintessence
  (`spill:<element>`) or a pint (`ale`, 4 pennies, only in a tavern), offered as 🎁 choices when you talk to
  them (`giftChoices`), one each between sleeps (`gifted`, cleared by `mendWounded`), +1 but only up to Warm
  (`GIFT_CAP` 2): the rest is earned.
- **Banter** (`BANTER`: `{a, b, when, lines}`, a pair's thread is its entries in file order; `next` picks the
  pair whose next exchange fits and has spoken least): `updateBanter` in js/explore/party/banter.js starts one after
  `BANTER.first` (40 s) of walking with two companions, then every ~150 s, sooner (6 s) after something they
  noticed or a won fight (`banterNudge`, `lastEvent`, kept 3 minutes; `when.after` 'fight', 'zeal', 'mercy',
  'deed'). `when.place` takes the place kinds of `ExploreParty.placeKind`, `when.night` waits for dark. Each
  line is a wrapped speech bubble over its speaker (`drawBanter`, the greetings' screen size, 230 px wide,
  2 s + 55 ms a character); it waits while a dialog is open or the party is hidden. `talked` (pair → done) and
  the last eight exchanges (`overheard`, shown in the satchel under Overheard) are saved. Threads so far:
  Durin and Sylvara 5, Wil / Nell and Sylvara 3, Durin and Wil / Nell 3, Thessaly and each of Durin, Sylvara
  and Wil / Nell 3, Thessaly and Brask 4, Thessaly and Oddny 3, Brask and Oddny 3, Brask and Durin 1, Oddny and
  Sylvara 1, Oddny and Wil / Nell 1, Malachar and Corra 4, Wil / Nell and
  Frederick 3, the Spirit-Speaker and Abner 3, Abner and Rue 3, Malachar and Frederick 3, Abner and Corra 2,
  Malachar and Abner 1, Frederick and Corra 1. Speakers may be `'you'` (a blue bubble over your wizard); none
  use it yet.
- **Not yet:** interjections with choices at story moments, Warm companions asking to talk, quests unlocked by
  Warm (step 8), feuding pairs refusing to share a party.
- Tests: `Explore._regard()`, `_approve(tag)`, `_waiting()`, `_banter()`, `_banterNow()`.

## As built (Thessaly, December 2026)

The user's call: three Albran companions weren't enough to leave replacements while two are busy, so Thessaly
became the fourth.
- **Joining** (the user's rule: no companion just joins you): at her chained gate on Gilden's Hill
  (`thessalyTalk` in `js/explore_gilden.js`): once any great house's standing is Trusted (`THESS_JOIN` 6), 🤝
  Travel together gets her proposal: she rides on your next charter with her guards and a sealed chest, and
  joins only if her ledger says you did well: guards kept whole, the chest unopened and unsold, the road cheap,
  and the bribe to look away refused (`docs/gilden-design.md`, "The Vellacourt run"). A wizard the houses let into
  their counting-rooms is her way to find each house's crack and bring the Hill down, then build it back with her
  name on it. `quests.gilden.thessJoined`;
  from then on her roster figure at the gate is absent (`absent`) and she's a companion like the others. The
  journal says when she wants a word. Her own quest is built (`js/explore_thessaly.js`; `docs/gilden-design.md`, "Thessaly's quest: The Gilded Daughter").
- **Homes:** her gate (`HOMES.gilden`, a fixed `tile` beside the chain, which `placeWaiting` now takes as well as
  a spawn) or the Wren's Nest.
- **Her guards go with her** (the user's rule): Brask and Oddny are her bodyguard minions in every fight, as in a
  duel (`bodyguards` in characters.json); they keep their wounds from fight to fight (the user's: no free
  healing; she should keep them from getting hurt), are real soldiers as a companion's, 24 HP each biting for 3 (`compGuards`; the duel's
  stay 3 HP biting 1; they never level up, so she's strong early and tails off), mend with the party at a night's sleep (a bed's 10%, so 3 a night) or in full at a healer (Canon Marrow and the Healing House heal whenever anyone in the party is hurt), or by a field dressing (5 HP for anyone, a fifth of a guard; 4–5 pennies each, sold in threes by Mother Agathe, Quarle and the wayside inns; given from their page in the satchel between fights, and only to fresh wounds: older ones wait for a rest), and one who falls is down, sitting fights out, till sleep puts HP
  back. They never die. Her HP is the duel's 38, scaled for them. On the map they walk behind her (`GUARDS` in
  `js/explore/party/following.js`, added to the followers after her in `updateParty`, the user's Brask and Oddny art), and
  their figures at her gate are absent while she's in your party (`absent` in `js/explore_gilden.js`). Tapping
  one gets a grumble (`ExploreParty.guardTalk`, `GUARD_LINES`). In banter they count as present whenever she is
  (`updateBanter`), so her threads with them play even when she's your only companion.
- **Kit** (`COMP_KITS`): Arcane and Water (a shipping house's daughter), inner and middle rings, and **Siren's
  Veil** alone: she's no great mage on purpose, her guards make up for it, and she never learns the outer ring
  (`maxRings` 2). Her abilities are all about manipulating people (the user's brief). Her path
  (`docs/companion-growth-design.md`): Timberhide (shields her guards too), Siren's Song, Enthral, Cleanse,
  Dark, Spellbind.
- **Siren's Song** (id `control`, was Control; works on any foe seat, wizard or fighter; `compSpells` in characters.json: an Explore companion's ability, never on the duel roster;
  `exploreWizardCfg` adds it for a `comp` seat that knows it). Arcane, Dispel, a curse, 3 mana at the middle
  ring, no upkeep (it lasts one turn). For the round after it lands, the foe's pick is hers (`controlledPick`
  in `js/duel/ai/wizard.js`, ahead of every AI in `elemAIChoose`): inner ring, it stands idle; middle, it swings its Attack
  at the weakest of its own side; outer, a wizard turns a Damage spell of its own (its own mana) on them, else it
  swings. With nobody of its own side left it stands idle. On the field the controlled foe goes for its own side
  (`teamChoose` keeps her pick, `planAI` and the engaged-blow swap aim at its side). A gold puppeteer's cross-bar
  and strings hang over it while it lasts (`controlled` in `drawWiz`); floats "🎭 Turns on its own side!" /
  "Stands idle".
- **Strong early, tailing off late** (the user's brief): her guards never grow (soak 3, bite 1 whatever her
  level), her levels add half the HP others' do (`compGrow` 0.5 in characters.json, read by `exploreWizardCfg`
  and `allyMax`: 38, then 43 / 47 / 52 at Veteran / Elite / Champion, against Sylvara's 64 → 112), and her
  tricks are for ordinary people: the song loses a ring of grip against an Elite or Champion fighter
  (`CONTROL_RESIST`, `controlResist`), and a wizard or an Echo may see through it by mage sight, rolled when it
  lands (it was a ring off for them too, until her path; a grip of 0 does nothing; the AI reaches for the ring that
  still turns the foe, if she can afford it, and doesn't waste it on one she can't hold even from the outer
  ring, `aiSigSensible`).
  `node tools/companion_sim.js [fights]` measures Albra's companions by stage: your plain wizard and one
  companion, knowing what they'd know then, against two fighters of that stage's level (Early recruits, Mid
  Elites, Late Champions, and a strong Echo pair). Last run (300 fights a cell), party HP lost per fight and how
  often the companion is struck down:

  | Stage | Sylvara | Durin | Thessaly | Thessaly before |
  |-------|---------|-------|----------|-----------------|
  | Early | 19 | 20 | **13** | 13 |
  | Mid | 14 | 14 | 23, 1% down | 14 |
  | Late | 22 | 26 | 28, 8% down | 23 |
  | Late, Echoes | wins 96% | 92% | 62%, 44% down | 75% |

  Along her path (Veil only early, Timberhide and the song by Mid, Enthral and Cleanse by Late, never the outer
  ring; 200 fights a cell): party HP lost Early 15, Mid 16, Late 26; against Echoes she wins 36% (67% struck
  down), and against two wizards (a new stage) 16%, Sylvara 57%, Durin 46%. The figures in the table were
  measured before that.

  Early she's the best of them: foes go for her and her guards, and you come out almost untouched. From the
  Elites on they cut through her guards and focus her, so she costs the party more and falls now and then.
  Halving her growth did most of it; Control's resistance matters little (Control decides few fights either way;
  it's cast about once in three early fights).
- **Siren's Veil** (was Glamour; the user renamed it, as Glamour didn't sound like Water) (the user's: "makes opponents not target her if there's another viable target"; then "it should
  last until dispelled and require upkeep, it's her version of ironskin"): her second ability, in her kit from
  the start beside Control. A Water Protection buff (`compSpells`), untimed like the armour buffs: it lasts until
  a Dispel strips it, and she pays the usual 1 mana a round to keep it up. Like a hide it has one strength: 2 mana
  at any ring (`flatCost`, which `sigAtTier` reads). While it's up, a foe choosing whom to aim at looks past her
  while anyone else on her side will do (`aimableFoes` in the AI's targeting, the ganging check and minions'
  targets; `teamTarget` in field battles, where "viable" means in reach this round). It only steers the AI's
  choice: a burst, a blast at every foe or a human's own aim still find her. The AI raises it when foes aimed at
  her last round (`AI_VEIL`), only with an ally beside her and an income that carries the upkeep. Sim (300
  fights a cell, party HP lost / struck down; `NOGLAM=1` leaves it out): Early 16, Mid 21 (1%), Late 30 (4%),
  Echoes won 54% (49% down), against about 14 / 23 / 27 / 62% without it. It's up for about a quarter of foes'
  choices and moves the blows onto you rather than saving the party HP, so her tailing off late stands.
  **Mage sight** (the user's: "wizards and Echoes and other magical beings should have a chance to see through
  it"): each foe rolls once a round to see through it (`seesThrough`): a seat's `mageSight`, else a wizard 35%,
  an Echo or elemental 55%, anyone else never (`MAGE_SIGHT`); Aurelia (a seer) 70%, the Talons 25%, the
  Stillmark captain and the Prefect (witch-finders) 30%. With it (300 fights a cell): Early 15, Mid 20 (2%),
  Late 33 (8%), Echoes won 55% (47% down); a veiled Thessaly is aimed at 17% of the time, mostly by those who
  saw through it or when nobody else is left.
- **Talk** (rewritten to the user's brief): place lines (the houses she means to ruin, her guards), deeds (she
  may join before Finals, so she has `graduate` and `ashgrove` lines), waiting, ready-to-learn
  (`js/explore_party.js`); tastes (mercy −1, zeal 0; crews, the Delve's fame, the Heart slain, anything that
  hurts Quarrender's timber trade; she backs winners, so the Dominion's chains endings please her and the
  Wardbreaker doesn't), reactions, gifts (arcane and water spill, ale), leaving, sulking, coming back, and banter
  with Durin 3, Sylvara 3, Wil / Nell 3 and her guards (above) (`js/companion_talk.js`).

## Answered (December 2026)

1. **A led companion's casts:** you pick their spell and target; they cast it themselves, with no minigame. Whether
   it lands, and how well, is set by their level and the spell's difficulty.
2. **Banter frequency:** about one exchange every 20–30 minutes of play, never two on one map visit, and a 💬 in
   the satchel to say none for now.
3. **Romance:** none for now; friendships and rivalries only.

## Companion fighters

Kazt, Ponn, Iestyn and your own King Badger, and leading fighters in general: `docs/companion-fighters-design.md`.
