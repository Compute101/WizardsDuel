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

The user's rule: these are standard, and foes use them too. A fighter's `techs` in `fighters.json` names the technique and the
level it's learnt at: Elite for most, Veteran for the named companions, leaders (knight, orc warboss, Stillmark captain, Thane-Warden) and the
Talons. The Red Tusk learns Cleave at Elite. All need the battlescape.

| | What | Who |
|---|---|---|
| **Shield Bash** | ×0.75, and knocks them back a tile and off balance: one tile of movement next round (`offBalance` in `js/field_battle.js`), so whoever they were on can get clear. Without that the knock back did next to nothing, as they just walked back; nowhere to go and they're slammed for 4 more (armour takes its share) | Shield-bearers: soldier, knight, the Delve's warrior, Tuskhold warriors and guards, Stillmark captain, deep wardens, Kazt |
| **Cleave** | ×0.75 on each of two foes beside them; only one there and it's a plain Attack | Big axes: halberdier, big orcs, deep delver, the pit's berserker, gladiator and Red Tusk, Ponn |
| **Pinning Shot** | ×0.6, and they can't move next round; never two rounds running | Archers of every kind, Iestyn |

The AI (`techPick`, `TECH_AI` in `js/field_battle.js`) cleaves where two stand together, pins a blade still on its way and
bashes a foe off its casters and archers. Fist fights have none, and a little explorer's foes never use them.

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
