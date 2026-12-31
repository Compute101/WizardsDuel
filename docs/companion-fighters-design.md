# Albra's companion fighters

Four named fighters who can walk with you on Albra, asked for by the user: a gruff dwarf with an axe and shield, an
open-minded, questionable orc who'll guard you for coin, your own King Badger, and a stern elven archer who joins
because trouble follows you. They're companions like any other (`docs/companions-design.md`): never dead, regard, gifts,
banter, homes to wait at. Being fighters, they grow by fights won (`COMPANION_WINS`), wear armour that can break
(`docs/armour-design.md`) and learn no lessons.

## The four

| | Who | Weapon and armour | Ability |
|---|---|---|---|
| **Kazt Zgiath** (`kazt`) | A dwarf wagon guard who has never lost a wagon. Worries about everybody and hides it by complaining. Counts the party under his breath. (Durin remembers wrongs; Kazt remembers scarves.) | Axe and shield, half plate | **Hold the Line** |
| **Ponn'kupp'xogga, "Ponn"** (`ponn`) | An Urth orc woman who'll try any food, god or job once, and is quite honest about being for sale | Two-handed axe, brigandine | **Bodyguard** |
| **Iestyn Hebog** (`iestyn`) | A Talon, nephew of Captain Gwilherm Hebog, who keeps a record of disturbances. You were at nine of eleven. Never jokes | Longbow, leather | **Overwatch** |
| **Your badger** (`my_badger`) | A cub you raised at Anvilmoot, with its own name, coat and favourite element | Teeth | **Favourite element** |

## The abilities (`PERKS` in `js/game.js`; only on the battlescape)

The user's rule: they start weak and grow, a step a level (3 / 8 / 15 fights won), on top of the HP and Attack a level
gives. The numbers per level are lists in `PERKS`, read by `perkAt`; the words (`grows`) show on the companion's page in
the satchel, a level reached and what's to come, and in a toast when one is reached (`fighterGrowth`).

| | Recruit | Veteran | Elite | Champion |
|---|---|---|---|---|
| **Kazt: Hold the Line** (a pick, a Guard) | Blows at friends beside him ×0.75 | Shield Bash | Foes beside him can't step away | Blows at them ×0.5, spells ×0.75 |
| **Ponn: Bodyguard** (always on, beside you) | Takes the first blow aimed at you each round | Cleave | Her Grapple lands in full (`traitAt`) | Takes every blow, and once a round strikes back at a blade for half her Attack |
| **Iestyn: Overwatch** (a pick) | Stands still and aims at a foe; the first to come within 2 tiles of a friend gets the arrow instead, and stops there | Pinning Shot | That arrow ×1.25 | Stops two foes |
| **Your badger: Favourite element** | Its favourite cast within 4 tiles: blows ×1.25; the opposite ×0.5 | Its Grapple lands in full | ×1.5, and mends 4 HP | Burrow |

- **The standard technique comes at Veteran** (3 fights won), the best of their own ability at Champion (15): a technique any
  trained soldier knows isn't a capstone, and theirs came later than an ordinary Elite soldier's.
- **Overwatch was redone**: it used to lose the shot if nobody came, so it was worse than simply shooting. Now the arrow is
  never lost: nobody comes, and it goes where he aimed it. What it costs him is his move, and the choice of target.
- **Burrow**: under everyone to come up biting beside a foe within 6 tiles, wherever they've moved to; not across water,
  not while Grappled or rooted, not two rounds running.
- Magic and Grapples get past Ponn, and a Guard of your own keeps the blow. Left to herself she stays beside you.

## Techniques (`TECHS` in `js/game.js`): anyone trained can learn them

The user's rules: these are standard, foes use them too, and only once they've levelled up (a recruit knows none, on either
side). The player sees them called **Techniques**. How an ordinary fighter comes by them (the user's rule):

| Level | What they learn |
|---|---|
| Recruit | nothing |
| Veteran | one **physical technique**, at random (below); leaders and Talons their weapon's as well |
| Elite | the technique that goes with their weapon (`techs` in `fighters.json`: technique → level) |
| Champion | a second physical technique, at random, and their weapon's is **mastered** (better, below) |

All need the battlescape except the physical ones, which are always on (Protect and Taunt aside).

### Physical techniques (`BASICS` in `js/game.js`)

One at random from the ones that suit them, so it doesn't matter that they aren't equal (the user). Foes roll as a fight
starts (`basicsFor`); a companion, hireling or conscript keeps theirs for good (`basics` on their entry), on their page in
the satchel or their card in camp, where the second stays a surprise till it's learnt. Tapping someone in a battle lists
what they know; ⓘ says what each does. `trainedCfg` is a fighter's numbers with them.

| | What it does | Who |
|---|---|---|
| **Tough** | HP ×1.15 | anyone |
| **Strong** | +1 Attack | not bows |
| **Keen Eye** | +1 Attack | bows and crossbows |
| **Strong Soul** | Spells that strike them do ×0.8 (the best resist counts, they don't add) | anyone without warded plate |
| **Headstrong** | One hex in three slides off as it lands (cast hexes, not a pin or a taunt) | anyone |
| **Resolute** | −1 from every blow, shot and Grapple, after armour, at least 1 getting through; can't break | anyone |
| **Endurance** | Once a rest, at a round's end below half HP: 25% of max HP back, and it lasts after the fight | anyone |
| **Stamina** | Mends 5% of max HP a game hour between fights; a conscript wakes whole after a night | yours only |
| **Grit** | Once a rest, a hit that would put them down leaves 1 HP | anyone |
| **Blood Up** | Below half HP, their Attack does 2 more | not bows |
| **Riposte** | The counter from their Guard ×1.5 | not bows |
| **Iron Grip** | Their Grapple lands in full, guard or no guard | not bows, nor brutes (who have it) |
| **Rock Steady** | Can't be knocked back, taken down or put off balance (a Pinning Shot still holds them) | anyone |
| **Iron Stomach** | Poison and bleeding ×0.5 | anyone |
| **Well Kept** | Their armour breaks half as often | yours only, in armour |
| **Practised Swing** | An unwieldy weapon goes wide 20%, not 33% | maces, hammers, mattocks |
| **First Blood** | Their first hit of a fight does 3 more | anyone |
| **Protect**, **Taunt** | as below | not bows |

"Once a rest" (`spent`): any sleep or a healer brings it back; a foe has it once a fight. Nobody has both Grit and Endurance.
Endurance is the exception to "healing in a fight is temporary" (`secondWind`). Named fighters (`"pool": false`: Kazt, Ponn,
Iestyn, the Red Tusk, the Prefect) keep their set techniques, and beasts have none. Moving and dodging are being kept for the
rogues.

### Weapon techniques, Protect and Taunt

| | What it does | Who |
|---|---|---|
| **Protect** | A Guard, and the first blow aimed at a friend beside you lands on you instead, past your guard (your armour counts) | by chance; better: Ponn does it for you free, Kazt covers every friend beside him |
| **Taunt** | Blades within 3 tiles do ×0.75 to anyone but you, this round and next; archers, casters and Echoes ignore it | by chance; better: Ponn's carries 5 tiles (`tauntReach`), the Red Tusk's comes with an Attack (`tauntBlow`) |
| **Shield Bash** | ×0.75, knocked back a tile and **off balance**, one tile of movement next round; nowhere to go and they're slammed for 4 | shields: soldier, knight, Delve warrior, Tuskhold warriors and guards, Stillmark captain, deep wardens, Kazt |
| **Cleave** | ×0.85 on each of two foes beside you (one: a plain Attack) | big axes: big orcs, the berserker, the Red Tusk, Ponn |
| **Pinning Shot** | ×0.75, held next round and **off balance**; never two rounds running | bows: archers, hunters, Talons, Iestyn |
| **Second Rank** | ×0.85 at a foe two tiles away, past a friend; no counter reaches back (beside you: a plain Attack) | spears, halberds, the pit's trident |
| **Stagger** | ×0.85, and their next blow does a quarter | two-handed hammers: deep delver, Thane-Warden |
| **Steady Aim** | Stood still: one shot in three ignores armour and hits ×1.25; not two rounds running | crossbows: Stillmark's, the deep dwarves' |
| **Harry** | A full blow, and a wizard's next spell goes off a ring weaker | Stillmark's wardens and the Prefect (staves made against magic); knives, when somebody carries one |
| **Takedown** | A Grapple that puts them down: held next round and **off balance**; never two rounds running | the pit-brawler |
| **Charge** | A run of two tiles or more: ×1.35, and blows at you ×1.25 that round (no run: a plain Attack) | forest orcs, war-boars |
| **Fighting Retreat** | ×0.85, blows at you ×0.5 this round, then a step back out of reach | swords without a shield: nobody carries one yet |

**Mastered at Champion** (the user's: "at Champion their weapon technique also gets better"; `best` on `TECHS`, read through
`techAt`): the lighter blows land at full strength (Shield Bash, Cleave, Pinning Shot, Second Rank, Stagger, Fighting Retreat).
The ones that already hit in full get something else: Charge no longer leaves you open, Takedown's Grapple hurts half as much
again, Steady Aim finds the gap every other shot, and Harry spoils a wizard's next two spells. It goes for foes and named
fighters too. Protect and Taunt are physical ones, so they stay as they are. Test: `node tools/qa/fighters.js mastered`.

**Off balance** (`offBalance`, `open` 1.5): every blow at them does half as much again till the end of next round, whoever's it
is. Without it, holding or pushing someone won nothing at all (below).

**Dent** (a hammer blow that took 2 off their armour for the fight) was dropped: one dent took a sword's blow at a knight from 1
to 3, a second to 5, and the hammer, which already goes through 3 of it, gained 1. Plate is expensive; it should stay worth it.

### What each is worth: the team trials

`node tools/qa/tech_trials.js <technique|all|+<techs>> <team> [n] [level] [numbers to try]`: two identical teams of Elites on the
Arena's battle map, the AI playing every seat, one side with the technique and one without, swapping sides (a virtual clock: about
a second a fight). 50% means it's worth nothing. 80–200 fights a run, so ±4–5 points; about 15,500 fights in all.

| | As first designed | As built |
|---|---|---|
| Shield Bash (already in the game) | 49% (47% at a full blow) | 53–58% |
| Pinning Shot (already in the game) | **38%** | 52% |
| Cleave (already in the game) | 48% | 49–56% |
| Second Rank | 48–53% (63% at a full blow) | 53–60% |
| Stagger | 49% | 46–60%, mean 54% |
| Steady Aim | 51% | 50–55% |
| Harry (+1 mana, then +2) | 46%, 41% | 51–59% |
| Takedown | 45% | 53% |
| Charge | 63% (×1.5) | 54% |
| Fighting Retreat | 43% | 49–54% |
| Protect (a turn, no Guard) | 46% | 50–58% |
| Taunt | 46–52%; **81%** once it bit the same round, arrows too, at ×0.5 | 48–55% |

The physical ones, given to every fighter on one side (two soldiers, a halberdier and Malachar, 80 fights each, ±6): Strong
60%, Blood Up, Resolute, Iron Grip and Rock Steady 59%, Endurance 56%, First Blood 53%, Tough, Grit and Riposte 51%, Strong Soul
48%. Keen Eye is the sharpest: 76% for two archers and two soldiers. Not measured: Headstrong, Iron Stomach and Practised Swing
(they need the right foe or weapon), Stamina and Well Kept (nothing in one fight).

Everything a team knows at Elite, physical ones rolled afresh, against the same team knowing nothing: soldiers with an archer and
a wizard about 50% (before the physical ones), bands of fighters only 62–71%: control and extra blows count for more when
everybody is swinging something. So a trained band is a good deal more dangerous than its HP says, and wizards are the answer to it.

The AI (`techPick`, `standPick`, `TECH_AI` in `js/field_battle.js`, `FieldBattle._techAI` for tests) mattered as much as the
numbers: Ponn giving up her axe to Protect lost fights, so those with an ability of their own only Protect when they'd have
Guarded; nobody Protects or Taunts when most of the foes are casters and archers. Fist fights have no techniques, and a little
explorer's foes never use them.

**Leading** works for every companion fighter, the Red Tusk included: a led one gets Attack, Guard, Grapple and their
own ability in the panel, and any technique they've learnt. There's no roll to land them, as nothing is being cast.

**Their page in the satchel:** a fighter (hirelings too) has Weapon, Armour and Shield slots where a wizard has a staff and
robes, with a line for what each does (`armsOf` in `js/explore.js`; Attack, piercing and armour are the numbers they
fight with). The names are `weapon` {name, icon} and `shield` in `fighters.json`; the icons are in `js/wheel_art.js`. Give a
new fighter who can join you both. No Familiar slot.

## How they join (`js/explore_fighters.js`, words in `dialogue/fighters.md`)

- **Kazt**: on the Ore Road (Hollowmere, Chepstead, Gilden) you find his wagon under attack. A leg finds it 60% of
  the time (30% once you've walked on by) till you've helped. Win, and he comes along. He waits at the Wheatsheaf in
  Chepstead.
- **Ponn**: on Gilden's Long Quay from the start. A crown to hire, then 2 shillings every dawn. If your purse can't
  cover it she stands and watches politely, and sits out fights till you pay her (talk to her). She never turns on you.
  Once Devoted (regard 4) she still charges, but every fifth day gives the money back as a birthday present.
- **Iestyn**: at Elfhome, by the Heart Tree, once you've seen out a year of the Moriquende, however it ended.
- **Your badger**: ask the Badgermaster about any cub you reared to Steady. It costs the 40 shillings she pays you for
  one, once. One walks with you at a time; the others stay at the pens and remember their wins. A cub reared before
  this was built has its favourite element worked out from its coat.

Little explorers meet none of them.

## As built

- Fighters in `fighters.json` (`comp`, `perk`); `ck` on a battle unit is a companion's own key, `fav` a badger's
  favourite. The badger wears its own coat, painted by `ExploreBadgers._paint`.
- Test: `node tools/qa/fighters.js [join|lead|perks [fighter]|techs [fighter]]`; strength:
  `node tools/qa/fighters.js sim <fighter|fighter-|none> <n> [level] [foes' level]` (`-` takes the ability away).
- **Strength** (the AI playing everyone; you, a new graduate, and one companion; 4–9 fights each, so very rough). Against
  two soldiers, an archer and a halberdier, Veterans, with a Recruit companion: alone you win 1 of 8 (7 of 18 in an
  earlier run); Kazt 4 of 4, Ponn 5 of 5, Iestyn 5 of 5 and 4 of 4 (4 of 5 without Overwatch), the badger 3 of 5. Against
  the same four at Elite, techniques and all, with a Champion: alone 0 of 7; Kazt 8 of 9, Ponn 3 of 5, Iestyn 4 of 5, the
  badger 3 of 5.
- Art is still stand-ins (`js/placeholders.js`, `docs/art-prompts.md` 1i3): Kazt is the Delve's warrior, Ponn a forest
  orc, Iestyn a Talon. The badger needs none.

## Later

- The Spine-born cub as something special (it can be kept like the others now).
- A quest each.
