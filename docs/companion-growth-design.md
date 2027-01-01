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
  `js/explore/party/growth.js`. A level adds HP like a fighter's (`grow` on the seat). Hirelings don't level.
- **A led companion's reliability:** `LEAD` in `js/field_battle.js`: inner 72%, middle 58%, outer 42%, +5% a level,
  at most 98% (`leadRoll`); a miss tries the ring below (Partly woven), then fizzles. A trusted companion's casts
  don't roll.
- **What a wizard knows:** the hero's `known` (`{glyphs, elems, cats, rings, skin}`, "What a made wizard knows" in
  `js/duel`) already gates elements, categories, rings, the hide, Cleanse and Seal on the wheel and for the AI.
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
| **Sylvara** | Earth and Air; **Regen** (heal) | her path of six lessons (below); Ice, Lightning, Arcane only from a teacher, at a high price | Fire, Dark |
| **Durin** | Earth and Fire (the forge); **Bedrock** | his path of six lessons (below); the rest only from a teacher, at a high price | Lightning, Air |
| **Thessaly** | Arcane and Water, inner and middle rings; **Siren's Veil** only | her path of six lessons (below) | the outer ring, ever |
| **Wil / Nell** | their own element (your barred one) and one elective, inner and middle rings; **Spellfist** (below) | their path of six lessons (below) | their own barred element (your home one) |
| **Mainland companions** | the same rule: two elements, one ability (set aside for now: the Albran ones first) | as above | their bans |

- ❓ **Common abilities** (the hide, Cleanse, Seal): suggested learnt like anything else, except where the hide *is*
  the character and is their one ability. Seal Ward comes free with any Protection element (it's how wards work,
  not a spell to learn).
- **A path of about six lessons** (decided with Sylvara, December 2026): eleven lessons (every element, ring and
  ability) was too many, about 3,850 XP and a month of days away. A companion's whole game is about six lessons,
  roughly one per major place, and their signatures and hide come first, since they're who the companion is.
  Anything off the path stays possible from a teacher at a high price.
  - **Sylvara's path:** 1 Entangle, 2 Oakhide, 3 Vine Whip, 4 outer rings, 5 Water, 6 one more element of the
    player's choice, or Cleanse.
  - **Durin's path** (decided): 1 Stonehide, 2 Rockfall, 3 Stonesoul, 4 outer rings, 5 Water or Ice, 6 Cleanse or
    Arcane. Dark only from a teacher.
  - **Thessaly's path** (the user's, December 2026; she's no great mage on purpose, her guards make up for it,
    and she never learns the outer ring, `maxRings` 2): 1 **Timberhide** (her own hide, `compSkin` in
    characters.json: soaks 10 on herself for 3 mana and its upkeep, and puts a bark of 10 on each of her two
    guards too, for selfish reasons: a blow at a guard comes out of its own bark first, `barkOf` / `barkTakes` in
    `js/duel`; a shared pool of 30 was tried and was stronger, and the user chose separate barks),
    2 **Siren's Song** (was Control, id `control`: any foe seat, wizard or fighter, not only minions; a seasoned
    fighter, Elite or Champion, takes a ring off its grip, and a wizard or an Echo may see through it by mage
    sight, rolled when it lands, as with her Veil), 3 **Enthral** (her answer to wizards who see through the
    song: the AI puts itself in the foe's shoes, asks the foe's own AI what it would pick eight times and blends
    that with the usual pressures, `enthralRead`, `ENTHRAL_READ`; companions only, so duels are untouched),
    4 Cleanse, 5 the Dark element, 6 Spellbind. Kept as `path` on `COMP_KITS.thessaly`; the readiness toast names
    the next lesson on it (`nextOnPath`).
  - **Wil / Nell's path** (agreed; they had no signatures, so these are new, built round a brawler
    from the Boxing Club with a sister lost in the Wound, and working in whatever element is theirs): 1 **Stand
    By Me** (Protection: a ward on an ally, and they Guard that ally the same round), 2 Steelhide, 3 outer rings,
    4 a second elective, 5 Cleanse, 6 **Clemency's Tide** (a Water signature whatever their element, learnt not
    with XP but at the end of their sister's thread in the Drowned Quarter). **The one spell allowed past a ban**
    (decided): Clemency's magic is borrowed, not learnt, so when Wil / Nell are barred from Water (your wizard is
    Water) they still cast it. **Clemency appears when it's cast**, her Echo (`echo_clemency`) rising beside them
    in her water-made gown, so you know it's her doing it. **Two uses, by who it's aimed at** (decided): at an ally, a wave washes off their curses and leaves a Water ward; at foes, a wave knocks them back a tile and Drenches them (their next Lightning strike ×1.3, next Fire ×0.7). Its sector is suggested on the Dispel wheel, since both uses wash magic away ❓; cost and sizes to tune. Starting ability
    **Spellfist** (decided): one pick, a punch and an inner-ring strike of their element landing together the
    same round, 2 mana at the middle ring (built, below); half the damage is physical (a Guard or a hide stops that half), half magic (a
    ward stops that half), so it's hard to stop whole. It reaches only a foe next to them on the battlescape. (A
    first idea, a buff casting a round ahead for one stronger Attack, was worse than a plain strike and an Attack,
    and a lasting buff was too like Grozdak's Forge-Fists.) Every Wrenford teacher is on their doorstep at the Wren's Nest, so their lessons are the quickest.
- **Saves where a companion has already joined** (decided): trimmed to the starting kit like everyone else, with XP
  for the fights already won. The user has no such saves yet, so nothing needs keeping.

## XP and readiness

- **XP from:** quests (the most: 40–150 by size), story deeds (`deeds`: 50), won fights (10, +5 a foe level above
  theirs; nothing for a fight far beneath them). Numbers to tune to the game once it's more fleshed out (the user's call).
- **Ready to learn:** when a companion's unspent XP reaches the next lesson's cost, they say so (a line when you
  talk to them, a mark in the satchel's Party tab). Lesson costs rise: 100, 150, 200, 250, … (tuned later, with the XP).
- **Levels follow lessons:** Veteran after 2 lessons, Elite after 4, Champion after 6 (decided: the end of the path) (`SURVIVAL_LEVELS`, the HP
  boost as now). This replaces `COMPANION_WINS`; wins become XP.
- Spending is the player's choice: XP can be saved for a dearer lesson.

## What a lesson can be

| Lesson | XP | Notes |
|---|---|---|
| A new element (its glyph set, all three categories, inner and middle rings) | 1 lesson | in their preferred elements, quicker to learn (below) |
| The outer rings (every element they know, and any learnt later) | 1 lesson (decided) | short; self-taught is fine |
| One of their own signature abilities | 1 lesson | only their own three |
| A common ability (hide, Cleanse) | 1 lesson | |
| **Training** an ability they know (reliability) | no XP | costs only time; see Reliability |

## How they learn

A companion who's ready leaves the party to learn. **Every lesson takes a week of game time and a day of real time**
(decided; a game day is `DAY_MS`, 16 minutes of play; both, the user's meaning: done once seven game days have passed *and*
a real day, like the badger cubs' real days, so sleeping seven nights in a row doesn't skip it). While away
they're listed in the satchel as "Studying at …, back in n days"; when they're done they wait there (like a
companion sent home) and you walk there to collect them. **No calling them back early** (decided).

- **From a teacher (an NPC):** costs money, any element they're allowed. Teachers are places
  to visit and quest hooks: the Wrenford lecturers for elements (Professor Thorley's lecture list), Weizan for outer
  rings, Essyllt at Elfhome's Healing House for Cleanse and Water, Airkead Innal the runesmith at Anvilmoot for
  the hide and Earth, Fizzwick for Cleanse. Prices in shillings to a crown or two.
- **Self-taught:** free, but only their preferred elements and their own abilities. They
  go home to do it.
- **From each other:** both companions leave (the party may be you alone, with hirelings, for a while). The teacher must know it. Only elements, outer rings and common abilities: **signatures are never taught**
  (Sylvara can't give Durin Regen), to keep each companion distinct.
- **Hirelings never learn.** Gleaners and the lent badger stay as they are.

## Reliability

Built on the step 4 odds, but split three ways:
- **Level:** +3% a level (was +5%), so level alone stays useful but isn't everything.
- **Preferred elements:** each companion has one or two (Sylvara Earth and Air, Durin Earth). +8% in them, −5% in
  anything else (tuned to the game later). They also learn their preferred elements faster.
- **Mastery of each spell** (shown as pips on the spell book): Fresh −10%, Practised 0, Drilled +8%, Mastered
  +16%. A new spell starts Fresh.
  - **By use:** casts in fights that count (won, and foes at their level or above) move a spell from Fresh to
    Practised and on to Drilled. Spamming weak foes gives nothing.
  - **By training:** days spent at home drilling (no XP, like a short lesson) move it on, and only training reaches
    Mastered.
- **Trusted companions fizzle too** (decided): today only a led companion's casts roll; trusted ones roll at the
  same odds, so leading isn't the worse choice and growth shows whichever way you play.

## New common abilities (the user's proposals, December 2026)

**Decided (December 2026): these aren't common abilities after all.** Each will come with a companion or the late
game instead, so nothing here is built now:
- **Fly** is the ability of an **air mage**, a companion still to be introduced (proposed: Tuppence Nettlefold of
  Gimbaldry, `docs/gimbaldry-design.md`).
- **Unlock** is **Ponder's** ability, for when he's introduced as a companion.
- **Summon** belongs to a mage still to be decided.
- **Teleport** is a late-game ability, put in when the late game is built (still costing spill).

The notes below are kept for when each is built.

The common abilities so far (the hide, Cleanse) are battle spells that take a wheel sector. The user proposed more
that any wizard can learn, mostly for the world rather than the wheel. Two kinds, so the duel balance stays as it
is:
- **Rituals** (the name agreed): cast on the map, not in battle; no sector, no effect on duels or the balance sim. Fly,
  Teleport and Unlock.
- **Battle abilities:** take a sector like the hide and Cleanse, Explore only (never on the duel roster). Summon,
  Summon.

Anyone can learn them, your own wizard through teachers and the University, companions as lessons. A party uses
the best of what its members know.

| Ability | What it does | Other uses | Notes |
|---|---|---|---|
| **Fly** | While one of the party knows it, the party travels at a horse's speed with no stabling. A greater ring later flies at a bird's speed (the user's plan for flying). | Cross rivers, chasms and the Drift's holes onto the Wound; reach rooftops and the Heights' floating parlours; Run from a road fight always works; on the battlescape, step over low walls and water. | Tiring (agreed): flying time counts 1½ for weariness. Doesn't stack with the horse. |
| **Teleport** | Step between **leyline stones** long distances at once: one at each attuned place (the Great Orrery, Elfhome's Heart Tree, Anvilmoot's founders' stone, Gilden's Harbour Light, …), each attuned by visiting it. | Recall home from anywhere in an emergency (once a day). | Late game only, and each jump costs spill (agreed; how much is still open: 2 of the stone's element suggested). The road rule holds until then, and the stones are far apart. |
| **Unlock** | Opens magical doors and wards: sealed rooms in Corvanthe, warded chests, the Remnant Library's locked shelf, the Stillwater Gaol's cells. | Ring by the ward's strength (inner / middle / outer), so later doors need the outer ring. | A Dispel-family ability: Dispel's glyphs. |
| **Summon** | Calls an elemental spirit of the caster's element to fight for a few rounds. | A body like Fathom or a skeleton (soak, a bite of its element), on the existing minion system: stances, targeting. | Lasts 5 rounds (agreed) and is upkept. Battle ability. |

**Music is not a common ability** (the user's call): it suits a signature spell for a future bard companion.
The ideas kept for them: songs in battle, kept up with upkeep (Courage, allies' strikes +; Lullaby, a foe may lose
its next pick; Dirge, foes' wards wear faster), and on the map calming a crowd or a loose badger cub, busking in
taverns, luring Echoes away, the elves' music-locked doors and lifting the conscripts' spirits; an instrument
carried in the pack.

**More ideas** (suggestions):
- **Light:** lights the dark (the Delve, the catacombs, night streets), shows hidden doors and lets you read the
  world map's moon-letters.
- **Sense:** dowses for spill and hidden rooms, shows traps before you're near (the Rune Stair) and damp floor in the
  Delve.
- **Mend:** repairs broken things: Corvanthe's broken bridges (new shortcuts), carts on the road, gear.
- **Camp Ward:** sleep on the road without an inn: a warded camp halves the night's ambush odds.
- **Tongues:** talk to Varg, orcs, elementals and stonewakes, read old runes: new dialogue and quest choices.
- **Glamour:** a disguise to slip past toll crews, the Prefecture's checkpoints or a hostile house's bravos.
- **Beast-speech:** soothe animals: badgers settle faster, the horse never goes hungry.
- **Water-walk:** wade the flooded Sunken Harbour freely and cross rivers without a bridge.

## Build order

1. **Known magic for companions:** a `known` on Sylvara's and Durin's companion entries (with a `sigs` list, which
   `js/duel` learns to gate), starting kits, older saves kept as they are.
2. **XP and readiness:** XP from quests, deeds and fights; lessons and their costs; levels from lessons.
3. **Learning away:** teachers, self-teaching, studying and collecting, the satchel's status.
4. **Teaching each other.**
5. **Reliability:** preferred elements, mastery by use and training, trusted companions rolling too.
6. ~~New common abilities~~ (dropped, December 2026): Fly goes to a future air-mage companion, Unlock to Ponder,
   Summon to a mage still to be decided, Teleport to the late game. See "New common abilities".
7. **More teachers:** Essyllt at Elfhome and a runesmith at Anvilmoot (built, below).
8. **Clemency's Tide:** Wil / Nell's quest, The Slow Way (built, December 2026: `js/explore_clemency.js`; design
   and "As built" in `docs/clemency-design.md`). It's never a lesson (`QUEST_SIGS` in `lessonOk`): the quest teaches
   it outright (`questSig`) and marks its path step done.
9. Later: mastery and preferred elements for the Mainland companions, then XP and fee tuning.

## As built

**Step 1 (December 2026): starting kits.** `COMP_KITS` in `js/explore/party/companions.js`: Sylvara Earth and Air with Regen
(`heal`), Durin Earth and Fire with Bedrock, Wil / Nell their own element and one elective from the Year's finale
(`Year.allyKnown`, the first two elements). What a companion knows is `magic` on its party entry (saved:
`{elems, rings, sigs, skin, cleanse}`), made from the kit the first time it's needed (`compMagic`), so companions
already in a save are trimmed too. `allyKnownFor` turns it into the seat's `known` (all three categories, every
glyph, inner and middle rings) for both screens. In `js/duel/modes/explore_battle.js`: `known.sigs` makes `exploreWizardCfg` drop the
signatures not learnt (their sectors cast the plain spell; the AI follows), a companion has no sector for a hide
or Cleanse it hasn't learnt (`loadoutItems`), and `known.cleanse === false` gates Cleanse (`cleanseUnlearnt`).
Seal Ward comes free with any Protection element (decided). Mainland companions aren't trimmed yet.

**Step 2 (December 2026): XP and readiness.** In `js/explore.js` (placeholder numbers, `COMP_XP`): a won fight
gives each companion who fought 10 XP, +5 for each level the strongest foe stands above them, nothing when every
foe is 2+ levels beneath them (`growAllies(fought, foeLv)`; field battles read the foes' levels from the result's
units, `rank` in `js/field_battle.js`, a wizard foe counting as a Veteran); a deed gives everyone in the party 50
(`noteDeed` → `partyXp`); a quest gives what its caller says (`api.compXp(n)`: a Gilden charter 60). Unspent XP is
`xp` on the party entry, lessons learnt `magic.lessons`; the next lesson costs `lessonCost(n)` = 100 + 50 × lessons
learnt. Reaching it toasts "ready to learn something new" once, the satchel's Party row shows `xp / cost XP` or
✦ Ready to learn, and talking to them opens with a ready line (`ExploreParty.ready`, `READY` in
`js/explore_party.js`). Levels come from lessons for Albra's companions (`LESSON_LEVELS`: Veteran 2, Elite 4,
Champion 6; `lessonLevel`, for step 3 to call); fights won still count (`wins`) but no longer level them. The
Mainland's companions keep `COMPANION_WINS`.

**Step 3 (December 2026): taking lessons.** In `js/explore/party/growth.js` ("Lessons"). Each companion's path is `PATHS`
(Sylvara, Durin, Wil / Nell as decided; **Thessaly** as agreed with the user: 1 Timberhide, 2 Siren's Song, 3 Enthral, 4 Cleanse,
5 Dark, 6 Spellbind, and never the outer rings, `maxRings` 2, which `lessonOk` honours); a step with more than one lesson is the
player's choice, and a step whose spell isn't built yet is passed over until it is, and a step a quest teaches (Clemency's Tide) is never
offered as a lesson
(`nextStep`, `lessonOk`). A ready companion's talk offers **Study X at <their home>** (self-taught, free, the next
step only, `lessonChoices`); the teachers offer **Teach <name> X** to every ready companion with you who's allowed
and doesn't know it (`api.teachChoices`, `teachChoices`): each lecturer in their college rooms their element
(`js/explore_colleges.js`), the Master of the Schools the outer rings, Fizzwick Cleanse (`js/explore_folk.js`), at
`TEACH_FEE` (placeholders: 15 shillings on their path, a crown off it), studied at Wrenford. Either way the XP is
spent at once and they leave the party (`startStudy`: `study` on the waiting entry, saved), done once
`STUDY_DAYS` (7) game days **and** `STUDY_REAL_MS` (a real day) have passed (`studyLeft` / `studyDone`). The game
now counts whole days (`days` in the save, `fwd` moves the clock on, `gameMin`). Talking to them there before then
says how long is left; after, they've learnt it (`finishStudy`: into `magic`, `lessons` +1, the path step marked in
`magic.path`, `lessonLevel`) and can come along. The satchel lists them as "Studying X, back in …" and won't Bring
them along; a toast says when one's done (`checkStudies`, after a sleep and on entering a map). Not built yet:
Clemency's Tide (planned in `docs/clemency-design.md`). The two other teachers came later (below, "More teachers").

**Step 4 (December 2026): teaching each other.** In `js/explore.js` ("Teaching each other"). A companion who's
ready to learn has **Learn from a friend…** in their talk (`learnFromChoices`), listing what each other companion
with you could teach them (`teachersFor`): any element, the outer rings, the hide or Cleanse the teacher knows
(`canTeach`) and the pupil is allowed (`lessonOk`: not banned, not known); never signatures. ★ marks a lesson on
the pupil's path. It's free, costs the pupil's XP like any lesson and counts toward their level (and the path step
it belongs to, if any); the teacher gains nothing yet (mastery from teaching may come with Reliability). Both
leave (`teachEachOther`): they go to the pupil's home for the week and the real day, their belts go to the
backpack, and the teacher waits there with `study.teach` (the pupil's key), so they can't be brought along early;
talking to them says "has finished teaching Sylvara Water magic" (`studyWhat`, `studyNote`, `finishStudy`).
Tested: Thessaly taught Sylvara Water at Elfhome, both waited there, both came free after the week and the day,
Sylvara knew Water and had one lesson. Sylvara can't learn Fire from Durin (she's banned from it), so he has
nothing to teach her until he learns the outer rings, the hide or Cleanse.

**Step 5 (December 2026): reliability.** A companion's cast odds (`castChance` in `js/field_battle.js`): the
ring's base (inner 72%, middle 58%, outer 42%; was 92 / 80 / 64, which the user found left nothing to grow into), +5% a level (`LEAD.perLevel`), +8% in a preferred element
or −5% in any other (`REL`; cleanse, seal and the hide have no element), and the spell's mastery (Fresh −10%,
Practised 0, Drilled +8%, Mastered +16%), kept between 20% and 97%. Preferred elements (`COMP_PREFER` in
`js/explore/party/mastery.js`): Sylvara Earth and Air, Durin Earth, Thessaly Arcane and Water, Wil / Nell their own element. A
"spell" for mastery is an element's magic (all three wheels), a signature, the hide or Cleanse (`knownSpells`;
mastery `{lv, n}` per spell in `magic.mastery`, `masteryOf`): of what's already known when it's first asked for,
the preferred elements are Practised and the rest Fresh, a lesson learnt after is Fresh. **By use:** every landed cast in a field battle is tallied
(`B.uses`, returned as `res.uses`), and if the fight's won against foes at the companion's level or above it counts
(`growAllies` → `addUses`): 4 casts take Fresh to Practised, 8 more Practised to Drilled (`MASTERY_USES`), with a
toast. **By training:** Go home and drill a spell… in their talk, or Drill a spell… when they're waiting at home
(`drillChoices` / `startDrill`): no XP, three game days and six real hours (`DRILL`), one step of mastery, and the
only way to Mastered. A lesson in a preferred element takes five days, not seven (`PREFER_DAYS`; the real day
stands). **Trusted companions roll too** (`trustRoll`, after the AI picks): a lower ring or a fizzle, shown only
when the round plays it. Led companions roll as before, now with the same odds (`ledCast` passes the element and
mastery key). The satchel's Party page lists a companion's spells with mastery pips and ★ for preferred elements.
Mainland companions have no mastery or preferences yet: only level counts for them.

**Stand By Me (built, December 2026):** Wil / Nell's first lesson, a second `partner` compSpell (`standBy`,
`spare`, so it takes an unlearnt Protection sector). Middle ring 6 mana (4 / 6 / 10): a ward of their element on
a friend, 18 / 30 / 45, and they guard that friend for the round: a blow at them (physical, not a bow shot) is
blocked as by the friend's own Guard, and an Attack is riposted for Wil / Nell's atk (`gs.standBy`, ally →
guardian, set in `executeSignature`'s ward branch, cleared as each round's picks resolve; `guardianOf`, read by
`strikeResolve`, which returns `by`; `strikeMiss` ripostes from `by`). Spells still go to the ward. On the
battlescape the guard holds only while they stand next to the friend (`fieldHooks.near`), so the AI steps in
beside them (`planAI`), and `supportPick` casts it on an endangered ally only when blows are coming
(`physThreat` 0.35+ from a foe near them, never an Echo, whose blow is a spell). Cast on themselves it's just a
ward. In a duel the AI casts it like any shareable ward.

**Spellfist (built, December 2026):** Wil / Nell's starting ability, a `compSpells` entry on the `partner`
character registered by `ensureChars` in `js/explore_year.js` (`COMP_KITS.partner.sigs`; an older save's partner
gets it from `compMagic`). Middle ring 2 mana (1 / 2 / 3 by ring): a punch for their atk (5, physical, `melee`: a
Guard stops it and counters, a hide soaks it, a ward doesn't) and, as it lands, a strike of their element for
5 / 8 / 12 (magic: a ward stops it, a Guard doesn't) (`executeSpellfist` in `js/duel/rules/resolve.js`). It's `spare`, so it
takes a Damage sector they haven't learnt (`loadoutItems`) and their own element keeps its plain strike; on the
battlescape it reaches only a foe next to them (`melee`, `reachOf` in `js/field_battle.js`). Against a plain
Attack (5, free) it's +8 magic for 2 mana; against a Lesser strike (8 for 3 mana) it's +5 physical for a mana
less, but only at arm's length. Numbers to tune with the rest.

**Thessaly's path (December 2026).** `COMP_KITS.thessaly` = Arcane and Water, Siren's Veil only, `maxRings` 2
(`compMagic` caps the rings and trims a save made before it back to the kit while no lesson is taken),
`path` as above. Timberhide is `compSkin` on her characters.json entry, put on a companion seat by
`exploreWizardCfg` (`cfg.comp`) and gated by `known.skin` like any hide. `node tools/companion_sim.js 200`
(her path by stage, and a new Late (Wizards) stage against Malachar and Cinder): party HP lost Early 15 (as
before), Mid 16 (Sylvara 12, Durin 15), Late 26 (25, 27); against Echoes she wins 36% (Sylvara 98%, Durin 94%),
against two wizards 16% (57%, 46%). In Mid she casts Timberhide about 3 times a fight and its bark breaks about
1.5 times. Enthral's read called the foe's pick 69% of the time against wizards (63% without it) and 35% against
Echoes (30%). Siren's Song is seen through about 1 time in 3 against Echoes and wizards.

**More teachers (December 2026).** `teachChoices` in `js/explore/party/lessons.js` takes a list of lessons (`teaches: [{kind,
id}…]`) and where the lesson's taken (`at`, a `HOMES` key, default Wrenford): the companion waits there till it's
done, like any lesson. **Essyllt** at Elfhome's Healing House (`elf_healer` in `js/explore_elfhome.js`) teaches
**Cleanse and Water magic** (the healers' waters), taken at Elfhome. **Airkead Innal, the runesmith of Anvilmoot**
(`am_runesmith` in `FOLK`, `js/explore_folk.js`, standing by the smithy inside the ore line's loop; the Delve
crew's runesmith stands in, `ph`, registered in `js/placeholders.js` with a prompt in `docs/art-prompts/anvilmoot.md`) teaches **the hide
and Earth magic**, taken at Anvilmoot; any `FOLK` entry with `teaches` / `teachAt` offers them through `townTalk`.
The teachers' fee is the same as Wrenford's (`TEACH_FEE`), and ★ marks a lesson on the pupil's path. Tested: the
runesmith offered Sylvara Oakhide and Durin Stonehide, Essyllt Durin Cleanse and Water, and Durin came back from
Elfhome knowing Water; the runesmith is reachable from both of Anvilmoot's spawns.
