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

- **Hold the Line** (a pick, a Guard that covers others too): a blow at a friend next to Kazt does half, and a foe next to him
  can't step away that round.
- **Bodyguard** (always on): when a blow is aimed at you and Ponn is next to you, she takes it instead. Magic and
  Grapples get past her, and a Guard of your own keeps the blow. Left to herself she stays beside you.
- **Overwatch** (a pick): Iestyn holds his shot. The first foe to come within two tiles of a friend, in range and in
  sight, is hit for half as much again and stops where it is. If nobody comes, the shot is lost.
- **Favourite element**: when the element your badger loves is cast within four tiles, its blows that round do half as
  much again; its opposite halves them.

**Leading** works for every companion fighter, the Red Tusk included: a led one gets Attack, Guard, Grapple and their
own ability in the panel. There's no roll to land them, as nothing is being cast.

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
- Test: `node tools/qa/fighters.js [join|perks [fighter]]`; strength:
  `node tools/qa/fighters.js sim <fighter|fighter-|none> <n>` (`-` takes the ability away).
- **Strength** (the AI playing everyone; a new graduate and one recruit companion against four Veterans: two soldiers,
  an archer and a halberdier; 13–18 fights each, so take them as rough). Alone you win 7 of 18 with about 3 HP left.
  With Kazt 15 of 15 and 25 HP (12 of 14 and 11 without Hold the Line); with Ponn 14 of 14 and 27 (15 of 16 and 17
  without Bodyguard); with Iestyn 12 of 17 and 15 (10 of 14 and 14 without Overwatch: a third of his held shots
  meet nobody, so in the AI's hands it breaks even, and it's better when you lead him); with a badger 12 of 15 and
  15 (12 of 15 and 13 without its favourite, which only counts if you happen to know that element).
- Art is still stand-ins (`js/placeholders.js`, `docs/art-prompts.md` 1i3): Kazt is the Delve's warrior, Ponn a forest
  orc, Iestyn a Talon. The badger needs none.

## Later

- The Spine-born cub as something special (it can be kept like the others now).
- A quest each.
