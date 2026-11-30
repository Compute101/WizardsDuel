# The Front Lines

Team-based skirmishes on the battlescape (the field battles of `js/field_battle.js`), set on the border between
the **Brazen Dominion** and the **Tuskholds** (docs/world-design.md, "The Mainland"). The user's brief: you've
been conscripted as a wizard captain and lead a squad against orcish troops, who aren't happy about being
attacked. The Tuskholders are civilised: towns, farms, their own religion, not particularly warlike. The war is
the Dominion's, and the Tuskholders are defending their homes.

## As built (step 1, November 2026)

🧪 Test → 🛡 **The Front Lines** (`Explore.open({front:true})`): Explore on its own save slot (`wd-front-slot`, a
random graduate the first time) on **the Tusk March** (`maps/tusk_march.json`), and `js/front_lines.js`
(`FrontLines`) runs the campaign. State is the save's `quests.front`.

- **You:** Captain, a conscript battle-mage. Your orders come from **Battle-Mage Malachar** (Malachar the
  Relentless works for the Dominion), in briefings with his face.
- **Your squad:** four named conscripts (`SQUAD_START`: Sergeant Odo Varrick, Dace Ironwright, Tamsin Fell, Pip
  Larkin), fighters from `fighters.json` (soldier, halberdier, archer). They keep their wounds between
  skirmishes; a night in camp after each heals half their HP (`NIGHT_HEAL`). One who goes down in a fight dies
  (`DIE_CHANCE` 35%, listed with the fallen) or is carried off badly wounded and sits out the next skirmish.
  Survivors of a won skirmish gain experience: a level every two (Recruit → Veteran → Elite → Champion,
  `SURVIVAL_LEVELS`). Short of four fit conscripts, take on another (`RECRUITS`; up to six with the wounded). Names stay clear of the hero creator's.
- **The Tuskholders:** `tusk_militia` (farmers with boar-spears, Long Reach, HP 28, atk 4) and `tusk_guard`
  (hold-wardens, Shield Wall, HP 40, atk 6), stand-in art until theirs arrives (`js/placeholders.js`,
  docs/art-prompts.md 1d). Their captain is **Urzog Furrowkeeper, Spirit-Speaker of Hollin Hold** (the user's
  art: `sprites/frontline/urzog.png`, `portraits/urzog.png`), a wizard registered at runtime (`URZOG`, off the
  duel roster): Blessing of the Furrow (Regen 4 × 4, on him or a warden; the healer AI casts it on hurt allies),
  Grudge of the Ancestors (a Dark DoT curse 3 × 4) and Tusk-Spirit (an Earth strike of 13); banned from
  Fire and Lightning; HP 52. Their spells borrow Regen's and Plague's looks.
- **Five skirmishes** (`MISSIONS`, each a field battle where it happens on the map):
  1. **The Greywater Bridge:** take the bridge from four farmers and a warden.
  2. **The Barley Fields:** drive the farmers off; ordered to burn the harvest (or burn the rotten stooks and say
     it's done).
  3. **The Spiral Shrine:** Urzog and his wardens on the rise; ordered to pull the shrine down.
  4. **Night at the Camp:** the orcs come for your camp from the woods at midnight.
  5. **The Hollin Road:** Urzog's last stand in front of Hollin Hold.
- **Choices:** what you do with the bridge's wounded, the harvest and the shrine count as **zeal** (⚒ Hammer:
  orders to the letter) or **mercy** (🌾 Furrow). Zeal 2+ makes the night attack and the last stand a level harder
  (`angry`). Mercy 2+ brings Urzog down the Hollin Road under a green branch before the last fight.
- **Endings** (`ENDINGS`): **The Furrow Truce** (talk with Urzog: the Greywater stays the border; you're sent to
  the Hallowmark front), **The Spirit-Speaker Goes Home** (beat him and let him go), **Hammer of the March**
  (bring him in chains: a medal, and a name among the orcs nobody will translate). The camp shows the ending and
  lets you begin again.
- **The captain's orders** (in `js/field_battle.js`, for any field battle where you have a side): 📣 ⚔ Advance (the
  team AI as before), 🛡 Hold (nobody on your side moves), ↩ Fall back (they only step away from the foe) and 🎯 Focus
  (everyone who can reach them goes for the foe you aim at, `TEAM_AI.focusOrder`), under the move and the pick.
  🏳 **Withdraw** (when the fight allows it, `canWithdraw`) pulls your side out: the skirmish is lost, nobody else
  falls.
- **The camp** (`openCamp`): the five skirmishes, your squad with HP and rank, the fallen, how the squad speaks of
  you, Orders (the next briefing) and ⓘ How it works. ✕ lets you walk the March; ⚔ Camp (top left) brings it back.
- **The Tusk March** (`tools/mapgen/tusk_march.js`, 56 × 40): the Dominion camp west of the Greywater, the old orc
  stone bridge, the Tuskhold fields east of it (fenced, the harvest stacked at the corners, a well), the spiral
  shrine on the rise to the south-east ringed by ancestor stones, and the March Road east to Hollin Hold. The
  orcs' own buildings (farmhouses, granary, spiral shrine, palisade, gate) are briefed in docs/art-prompts.md and
  go in once their sheet is cut.
- Tests: `FrontLines._state()`, `_go(i)` (fight skirmish i now), `_mission(id)`.

## Still to do

- Art: the Tuskholders' soldiers and buildings (above); Brazen Dominion conscripts in brass and crossed hammers.
- Reaching it from the story (a Dominion recruiter in Gilden? the Mainland isn't built yet).
- More skirmish types: hold a point for N rounds, escort, rescue; objectives beyond "last side standing".
- Orc morale: militia who break and run when their warden falls.
- Squad control: per-unit orders, or moving them yourself.
