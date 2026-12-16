# The Slow Way: Wil / Nell's quest (Clemency's Tide)

A plan (December 2026), not built; the user's answers to its questions are in "Decided" at the end. Wil / Nell
Ashby's own quest, the end of their sister's thread, and how they learn **Clemency's Tide**, the sixth and last
step on their path (`PATHS.partner` in `js/explore.js`; `docs/companion-growth-design.md`). Names are checked
against the creator's name lists (`NAMES` in `js/explore_hero.js`) and the townsfolk.

## What's already in the game

- **Clemency Ashby** was a first-year at the **Collegium** (Corvanthe's Arcane district) on the day of the
  Unweaving, fifteen years ago, when Wil / Nell was four. Her Echo is **Water** and walks the **Drowned Quarter**
  (Wil / Nell in Michaelmas: "I've seen her. She doesn't know me."). The family turned to gleaning the Corvanthe
  Road to look for her.
- **Echoes walk home** ("They walk home. They always walk home", Hilary; Dr Crowe and the Lamplighter: "For the
  ones coming home"). The finale's talk-down ends "Let's go and find her. The slow way.", and won back, Wil / Nell
  says "When you go east, I'm coming. We'll find her properly. The slow way."
- **Clemency's Echo** has its own fighter and art (`echo_clemency`, `sprites/echoes/clemency.png`, the weak Water
  Echo's numbers), fought beside Ashgrove when Wil / Nell has turned.
- **The spell** (decided, `docs/companion-growth-design.md`): a Water signature whatever Wil / Nell's own element,
  the one spell allowed past a ban, learnt at the end of this thread and not with XP. Aimed at an ally, a wave washes
  off their curses and leaves a Water ward; aimed at foes, a wave knocks them back a tile and Drenches them.
  **Clemency's Echo rises beside them in her water-made gown whenever it's cast**, so you know it's her.

## The idea

You can't bring her back. That's the Year's whole lesson (Ashgrove's Reweaving was the same kind of Word as the
one that made the Wound), so this quest doesn't undo anything. It's about Wil / Nell being **known** by their sister
for a moment, and Clemency choosing to stay near them. Her magic is lent, not learnt: she comes when it's called.

**Where home was** (the user: if the Ashbys had lived in the city they'd be Echoes too): the family lived
outside the walls, in **Hollowmere**, and still do; that's why they glean the Corvanthe Road. In term Clemency
**lodged in the Drowned Quarter**, on **Pennywater Row**, the cheap digs by the old harbour where Collegium
first-years took rooms (the Collegium and the Drowned Quarter are neighbours on the ring, so her walk crosses
Wallside from one into the other). Her landlady, Mrs Ottery, kept one rule: home by six,
supper on the table. The Unweaving caught Clemency on that walk on Midsummer's Eve, and her Echo walks it to her
lodgings every evening since: the only home inside the walls she had.

**Why she's Water when she studied Arcane:** she'd just taken Water as an elective (the primer in the Collegium
Library), and the Unweaving caught her by the harbour.

## When it opens

- You've graduated (Corvanthe is open) and Wil / Nell is with you as a companion.
- Their regard is **Warm** (2) or better: the companions' own quests are unlocked by regard
  (`docs/companions-design.md`, "Their own quests").
- They've had at least **three lessons** (the user's), so it comes mid-game, not straight after Finals.
- Not for a little explorer (Corvanthe is barred to them).

Then their talk gets **★ "The slow way"** (as Thessaly's quest adds its choices to her talk), and they mention it
in banter.

## The beats

1. **Hester Ashby at Hollowmere** (their mum, a gleaner who sells what the family finds at Hollowmere's
   market). Wil / Nell takes you to her. She's tired and kind, gave up on finding Clemency years ago, and doesn't
   want Wil / Nell going in. She gives you **Clemency's scarf**, the Collegium's colours (Arcane blue and silver),
   and the name only the two sisters used: Clemency called Wil / Nell **"Minnow"**. A choice in how you answer
   her (promise to bring Wil / Nell back; or tell her straight it's their choice) only changes what's said, and
   moves Wil / Nell's regard a point.
2. **The Collegium Library.** Imelda Lisle (Dr Nightingale's student, who has read there for eleven years) keeps
   the old lending register and lights the lamps. Clemency's last borrowing, the day before, was a Water primer,
   *On Tides and Their Keeping*: she'd just taken Water as an elective, which is why the Unweaving made her Water.
   Pressed into it is a note in her hand ("Home by six. Tell Minnow I'll bring the shells."). Imelda says the
   Echoes from the Collegium cross Wallside at dusk. If you've done Dr Nightingale's errand, she remembers you and
   gives the book; if not, a short favour (light the reading room's lamps with an Arcane cast).
3. **The walk home, at dusk.** From 19:00 to 20:30 Clemency's Echo walks from the Collegium's Wallside end,
   across the ring exit, into the Drowned Quarter and down to Pennywater Row: a fixed route, a figure walking ahead
   of you, wet footprints in gold left where she's been (the guides' trail, `showWay`). Get too close and she
   startles and vanishes into the water, back at the start the next dusk. Echoes and a toll crew are on the way, so
   there are fights. A party is meant to go (the lecturers' errands' rule: not alone into Corvanthe).
4. **The lodging house on Pennywater Row.** Flooded to the windowsills; a fixed room (the Drowned Quarter's house
   nearest the river bridge, like Wenna's Bakehouse in Cindergate) with the lodgers' supper table laid, the
   landlady's Echo still at the hearth, a jar of shells on Clemency's shelf (the ones she meant to bring Minnow),
   and Clemency's Echo sitting at the table as if waiting for supper. The landlady's Echo doesn't fight unless the
   talk-down fails. No foes in the room, so the door isn't
   barred.
5. **Being known.** Like the finale's talk-down, but this time the player helps Wil / Nell choose what to say
   (three lines each round, three rounds; two of the three need to be right). The right things are the scarf, the
   shells, "Minnow", Mum's name and the six-o'clock note. The wrong ones are promises (bringing her back, the
   Reweaving, "come home with us"), which frighten her. Each right line steadies her (a lamp in the room brightens);
   each wrong one dims it.
   - **Bring a light** (optional): the Lamplighter in Gloamside gives a lamp "for the ones coming home" once
     you've asked him Dr Crowe's question. Carrying it, the first wrong line doesn't count.
   - **She's known them:** she says "Minnow" back. She can't stay and she can't come home, but she'll come when
     called. **Clemency's Tide is learnt** (straight into `magic.sigs`, its path step done; no lesson, no week
     away), a deed `clemency` for the companions to speak of, Wil / Nell's regard +2, and a toast. Wil / Nell sits
     on the step for a while (a short scene); then back to Hester (step 6).
   - **She panics:** the room floods and her Echo fights (a story fight on the room's floor with a few Water
     Echoes; she can't be killed: at half HP she breaks into water and is gone). Come back the next dusk and try
     again. Nothing's lost but time.
6. **Back to Hester.** Wil / Nell tells her, and brings the jar of shells home. Hester gives Wil / Nell the scarf to
   keep (the user left it open; it's the warmer ending, and it can be a charm-slot keepsake later). The quest ends; Wil / Nell's banter about Clemency changes from looking for her to her
   coming when called.

## What Clemency's Tide needs in battle

- A `compSpells` entry for `partner` in `characters.json`, `elem:"water"` whatever their element, with
  `noBan:true` (or an id list `BAN_PASS`) so `elemForbidden` / `lessonOk` let it through when Wil / Nell is barred
  from Water.
- **Two uses by target** (decided): at an ally, wash off their curses (all of them at the outer ring, `CLEANSE_COUNT`
  by ring) and raise a Water ward (wheel-ward sizes by ring); at a foe, a Water strike that knocks them back a tile
  on the battlescape (`fieldHooks`, a new knockback step: the tile behind them if it's free) and leaves
  `drenched` (`DRENCH`). On the battle screen the knockback does nothing.
- **Its sector:** the Dispel wheel (the user's), since both uses wash magic away. Cost and sizes to tune with
  `node tools/companion_sim.js`.
- **Clemency appears:** her Echo sprite rises out of a pool beside Wil / Nell, sweeps her arm and the wave runs from
  her (a new `SPELL_VFX.clemency`, with `spawnWave` for the strike and the ward's phase-in for the ally use), then
  sinks back.
- The AI: the ally use when a friend has two or more curses or no ward under pressure; the foe use against a foe who
  has a Lightning-caster ally of theirs, or to push a blade off a hurt friend.

## What's needed to build it

- **People:** Hester Ashby (Hollowmere's market; new art, placeholder: a peasant woman recolour, with a prompt in
  `docs/art-prompts.md`), Imelda Lisle (exists), the Lamplighter (exists).
- **Clemency walking:** a story actor that walks a fixed route at dusk and fades into the water when you come too
  close (the strollers' walking, `roadPath`, with her own route and a fade).
- **Places:** the Pennywater Row room (a fixed room on the Drowned Quarter map, type `cottage`, a flooded floor and
  a laid table; the landlady's Echo a recoloured weak Water Echo); the Collegium Library's register (lore on an object).
- **Code:** `js/explore_clemency.js` (`ClemencyQuest`, state `quests.clem`), hooked into `ExploreFolk` like
  `ThessalyQuest` (talk, `onMap`, `tick` for the dusk walk), Wil / Nell's talk choices through `talkAlly`, and the
  spell in `js/game.js`.
- **Tests:** a script that starts a Random Graduate with Wil / Nell, sets the regard and lessons, and walks the beats
  (`Explore._clem(stage)` to jump between them).

## Decided (the user, December 2026)

1. **Home:** not the Drowned Quarter: anyone living in the city that day became an Echo. The Ashbys lived in
   Hollowmere and still do; Clemency lodged on Pennywater Row in term, and her Echo walks to her lodgings.
2. **Names:** Hester (their mum) and "Minnow" are kept.
3. **Opens** at Warm regard **and** three lessons.
4. **No cruel bottling choice.**
5. **The scarf:** left to me; Hester gives it to Wil / Nell.
6. **Clemency's Tide** sits on the Dispel wheel.

The landlady is Mrs Ottery (checked against `NAMES` and the townsfolk).
