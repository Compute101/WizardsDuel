# The Front Lines

Team-based skirmishes on the battlescape (the field battles of `js/field_battle.js`), set on the border between
the **Brazen Dominion** and the **Tuskholds** (docs/world-design.md, "The Mainland"). The user's brief: you've
been conscripted as a wizard captain and lead a squad against orcish troops, who aren't happy about being
attacked.

**The user's picture of the Tuskholders** (November 2026): civilised orcs, with towns, farms and their own
religion, not particularly warlike, but they **do have real soldiers**, or they wouldn't have lasted against the
Dominion. Their soldiers wear **bone and furs, well made and kept**. Their shaman captain dresses more tribally,
since that's the Spirit-Speakers' traditional dress. And (the user, later): the bone is **ceremonial**. For the
orcs **magic is mystical**, passed on by word of mouth, never taught in a university; but they're no technological
laggards: they **mine and smith and make good steel**, skilled craftsmen. So their soldiers wear good steel with
bone and fur over it. The Dominion attacks them because they aren't human, and above all because they're orcs; the
wider politics (Hallowmark, Wyrmreach, the deep dwarves, Albra) are in `docs/world-design.md`, "The Mainland's
politics". They're **vegetable and pig farmers** more than grain
farmers, and keep **a lot of boars**: **small holdings tended by orc families**. The player should come to feel
more for the orcs than for the Dominion, which is **a bit fascist**.

**The shape of the campaign** (also the user's): you start by pushing out from the border, which is barren and
muddy and has the most soldiers; if that works you push into forest and scrubland, driving their soldiers back;
and finally you fight in the orcs' own farmland.

## As built (step 2, November 2026)

🧪 Test → 🛡 **The Front Lines** (`Explore.open({front:true})`): Explore on its own save slot (`wd-front-slot`, a
random graduate the first time), and `js/front_lines.js` (`FrontLines`) runs the campaign on the zone the front
has reached. State is the save's `quests.front` (`v: 2`; a first-version campaign starts again).

- **The Dominion:** your orders come from **Battle-Mage Malachar** (Malachar the Relentless works for the
  Dominion), and at his elbow **Prefect Corvel Sallow** of the Brazen Creed ("One Brass, One Will. What we strike,
  we own."), who reads the Creed, wants names for his reports, burns enemy papers and takes conscripts away "for
  re-education". The conscripts come from towns the Dominion took (Varrow).
- **Your squad:** four named conscripts (`SQUAD_START`: Sergeant Odo Varrick, Dace Ironwright, Tamsin Fell, Pip
  Larkin), fighters from `fighters.json` (soldier, halberdier, archer). They keep their wounds between
  skirmishes; a night in camp after each heals half their HP (`NIGHT_HEAL`). One who goes down in a fight dies
  (`DIE_CHANCE` 35%, listed with the fallen) or is carried off badly wounded and sits out the next skirmish.
  Survivors of a won skirmish gain experience: a level every two (Recruit → Veteran → Elite → Champion,
  `SURVIVAL_LEVELS`). Short of four fit conscripts, take on another (`RECRUITS`; up to six with the wounded).
  Names stay clear of the hero creator's. Those the Prefecture takes are listed apart.
- **The Tuskholders** (`fighters.json`, `front:true`, kept off Survival with `explore:true`): **warriors**
  (`tusk_warrior`, steel hauberk under ceremonial bone and fur, shield, axe; Shield Wall, HP 34, atk 6), **spears** (`tusk_spear`,
  Long Reach, HP 30, atk 5), **hunters** (`tusk_hunter`, horn bows; At Range, HP 20, atk 4), **hold-wardens**
  (`tusk_guard`, veterans in boar-bone plate and bear fur; Shield Wall, HP 40, atk 6), **smallholders**
  (`tusk_militia`, pig-farmers with boar-spears; Long Reach, HP 28, atk 4) and **war-boars** (`tusk_boar`, Brute,
  HP 24, atk 6), who only join a fight once their art exists (`needsArt` on a mission's foe). All but Urzog stand
  in with the Moriquende's raider orcs until their art arrives (`js/placeholders.js`, docs/art-prompts.md 1d).
  Their captain is **Urzog Furrowkeeper, Spirit-Speaker of Hollin Hold** (the user's art:
  `sprites/frontline/urzog.png`, `portraits/urzog.png`), a wizard registered at runtime (`URZOG`, off the duel
  roster): Blessing of the Furrow (Regen 4 × 4, on him or a warden; the healer AI casts it on hurt allies), Grudge
  of the Ancestors (a Dark DoT curse 3 × 4) and Tusk-Spirit (an Earth strike of 13); banned from Fire and
  Lightning; HP 52. Their spells borrow Regen's and Plague's looks.
- **Three zones** (`ZONES`, each its own map; the camp panel lists the skirmishes under them, and the front moves
  on to the next map when a zone is won, with a few lines on what it's come to, `enter`):
  1. **The Mire** (`tools/mapgen/tusk_mire.js`, 52 × 36): no-man's land in the rain (`fx:'rain'`, a dark brown
     `haze`): the Dominion trench in the west (planks, sacks, crates, the crossed-hammer standards, a brass plaque),
     churned bare mud with puddles, stumps, dead orchard trees and wrecked wagons, and the Tuskhold line in the
     east (earthworks of logs and stones; their stakes, war-totems and hide tents once their art exists).
  2. **The Hollin Scrub** (`tools/mapgen/tusk_scrub.js`, 54 × 38): thick wood and scrub (trees, bushes, bracken,
     foxgloves) round five glades, a winding hunters' track, and the Greywater with its old orc stone bridge.
  3. **The Hollin Holdings** (`tools/mapgen/tusk_march.js`, map id `tusk_march`, 56 × 40): seven family holdings,
     each a tilled kitchen plot with its harvest (greens, apples, sacks), a pig pen, a well or a washing line; the
     spiral shrine on the rise ringed by ancestor stones; the March Road east to Hollin Hold. Farmhouses, sties,
     pigs, boars and the palisade go in once their art exists.
- **Seven skirmishes** (`MISSIONS`):
  1. **Over the Top** (the Mire): across the mud at the Tuskhold line: two warriors, a spear, two hunters.
  2. **The Bone Redoubt** (the Mire, at night): hold the taken line against their counterattack from north and
     south (a hold-warden, a warrior, spears, a hunter, a war-boar).
  3. **The Thornwood** (the Scrub): their hunters' rearguard in a glade.
  4. **The Greywater Ford** (the Scrub): the soldiers' stand on the far bank, Bridge-Warden Hrog.
  5. **The Smallholdings** (the Holdings): their soldiers spent, the pig-farmers on the road with boar-spears.
  6. **The Spiral Shrine:** Urzog and his wardens on the rise.
  7. **The Hollin Road:** Urzog's last stand in front of Hollin Hold.
- **Choices** count as **zeal** (⚒ Hammer: the Prefecture's orders to the letter) or **mercy** (🌾 Furrow), and
  each costs something:
  - Over the Top: Pip let a fleeing orc boy go; give the Prefect his name (Pip is taken, `take`) or say you
    called the halt.
  - The Bone Redoubt: a fallen warrior's letter home about the new piglets; burn it, as all enemy papers, or keep
    it.
  - The Thornwood: the rearguard was covering families with handcarts and pigs; cut them off, or let the column
    pass and report the track empty.
  - The Greywater Ford: the wounded bridge-warden; march them to the work gangs, or let them limp home.
  - The Smallholdings (before the fight): burn the holdings and slaughter the herds, or turn the pigs loose into
    the scrub and burn an empty barn for the Prefect's smoke.
  - The Spiral Shrine: pull it down, or leave it standing.
  - **The Prefect calls** once your mercy reaches 2 (`prefectCalls`): he takes your most seasoned conscript "for
    re-education".
  - Zeal 2+ makes the night counterattack and the last stand a level harder (`angry`).
- **Endings** (`ENDINGS`): mercy 3+ brings Urzog down the Hollin Road under a green branch before the last fight
  (he's heard of what you did): **The Furrow Truce** (talk: the Greywater is the border again; you're sent to the
  Greatspine, where the deep dwarves' traps are the only enemy), or at mercy 4+ **The Turned Coat** (take off the brass and go over; your squad follows; the
  Prefecture puts a price on your head and Hollin's children pin the poster to the pigsty door), or fight. Beat him
  and choose **The Spirit-Speaker Goes Home** (let him go) or **Hammer of the March** (chains, a medal, a name
  among the orcs nobody will translate). The camp shows the ending and lets you begin again.
- **The captain's orders** (in `js/field_battle.js`, for any field battle where you have a side): 📣 ⚔ Advance (the
  team AI as before), 🛡 Hold (nobody on your side moves), ↩ Fall back (they only step away from the foe) and 🎯 Focus
  (everyone who can reach them goes for the foe you aim at, `TEAM_AI.focusOrder`), under the move and the pick.
  🏳 **Withdraw** (`canWithdraw`) pulls your side out: the skirmish is lost, nobody else falls.
- **The camp** (`openCamp`): the zones and their skirmishes, your squad with HP and rank, the fallen, those taken by
  the Prefecture, how the squad speaks of you, Orders (the next briefing) and ⓘ How it works. ✕ lets you walk the
  zone; ⚔ Camp (top left) brings it back.
- `tryPlace` in `tools/mapgen/builder.js` takes `anyGround` so props can stand on bare mud (the Mire).
- Tests: `FrontLines._state()`, `_go(i)` (fight skirmish i now), `_mission(id)`, `_reset()`.

## Still to do

- Art: the Tuskholders' soldiers, war-boars and buildings (above); Prefect Sallow's portrait; Brazen Dominion
  conscripts in brass and crossed hammers.
- Reaching it from the story (a Dominion recruiter in Gilden? the Mainland isn't built yet).
- More skirmish types: hold a point for N rounds, escort, rescue; objectives beyond "last side standing".
- Orc morale: smallholders who break and run when their warden falls.
- Squad control: per-unit orders, or moving them yourself.
