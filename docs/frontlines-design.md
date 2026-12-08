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
more for the orcs than for the Dominion, which is **harsh and ruled by its creed** (the Brazen Creed; never call it fascist in the game or the docs: too modern a word, the user's rule).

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
- **Your squad:** four named conscripts (`SQUAD_START`: Sergeant Odo Varrick, Dace Ironwright, Kit Fell, Pip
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

## Act II: the Hallowmark war (as built, November 2026)

The user's idea: **beat the orcs and the Dominion gets carried away and attacks Hallowmark.** "Beaten" means the Dominion makes a territorial gain and scores a victory, not that the orcs are defeated (the user, later): emboldened, it attacks Hallowmark over **a slight** (Hallowmark's envoy wouldn't stand for the Creed at the victory feast in Varrow, and a Hale broadsheet called the Tusk March "a squabble over pigsties"). Hallowmark hates
wizards and shuts every one it finds in **magically warded prisons** (like Spellhold in Baldur's Gate II), where
they're **forced to make weapons effective against magic**: silence staffs, potions (Hallowmark doesn't mind magical
artifacts, being objects it controls, unlike wizards: a bit hypocritical), magic-resistant armour and enchanted
crossbow bolts. Its squads have **soldiers with silence staffs and potions**, and **captains in magical armour**.

- **When:** after an Act I ending where the Dominion wins its ground on the March, the Tuskholds pushed back but not defeated (**Hammer of the March** or **The Spirit-Speaker Goes
  Home**, `ACT2_AFTER`), the camp offers 📜 **Act II: the Hallowmark war** (`startAct2`): Act I's ending is kept as
  `act1`, the squad comes with you healed, and zeal, mercy and notes start again (`act: 2`; `list(s)` gives the
  act's skirmishes, `MISSIONS2`). The Truce and the Turned Coat don't lead there: the Dominion never won.
- **Hallowmark's gear** (`gear` on a fighter in `fighters.json`, read by `gearOf`; `HALLOW_GEAR`,
  `addStartingGear`, `silenceStaffHit` in `js/game.js`):
  - **Silence staff** (`silence {pct, rounds}`): an Attack of his that lands Silences a wizard (Mordant's curse:
    their spells fail `pct` of the time). 35% until the next round's end (`rounds` 2, as effects tick at round end):
    at Mordant's 50%, a lone wizard beat a warden, a crossbowman and a captain only 45% of the time (against 91% for
    a soldier, an archer and a knight); at 35%, about 56%. Fighters (your conscripts) aren't affected.
  - **Potions** (`potions n`, `potionHeal` 35% of max HP): below `potionAt` (45%) HP he drinks one behind a Guard
    instead of fighting (`fighterAIChoose` → `executeAction`'s Guard).
  - **Enchanted bolts** (`unravel n`): a bolt that lands also unravels n from a magic ward (`elemWardDispel`; a seal
    takes it). Silence and bolts work on any landed blow, melee or shot.
  - **Warded plate** (`magicResist pct`): a `resist` effect, `magicOnly`, of kind `gear` so no dispel strips it.
  - **Runed blade** (`blade {dmg, elem}`, the captain's: 2 Arcane; `runedBladeHit` in `js/game.js`): every swing
    that reaches also cuts `dmg` magic that only a ward stops: a Guard turns the steel but not the runes, a skin
    soaks only the blow, and a dodge, Vanish or Foresight means the swing never reached. The AI wards against it
    in a fight of all blows (`aiBladeWard`, `AI_ENCOUNTER.bladeWard` / `bladeWardHp`). A lone wizard is meant to
    struggle against Hallowmark's anti-magic squads (the user's): against a warden, a crossbowman and a captain
    about 33% (without the blade about 55%).
- **Fighters:** `hm_warden` (Long Reach, HP 30, atk 4, silence staff, 1 potion), `hm_crossbow` (At Range, HP 22,
  atk 5, bolts unravel 8, 1 potion), `hm_captain` (Shield Wall, HP 46, atk 6, runed blade 2 Arcane, warded plate 40%, 2 potions). They
  stand in with the halberdier, archer and knight (`js/placeholders.js`, docs/art-prompts.md 1e).
- **Two maps:** **the Hale Marches** (`tools/mapgen/hallow_march.js`, 54 × 38): Sedgecombe, a tidy, pious border
  village on the Hale Road (slate houses, the green and its well, the Chapel of the Still Flame, the witch-finders'
  gallows and notice board), barley fields, woods, and the Dominion's camp in the east. **The Stillwater Gaol**
  (`tools/mapgen/hallow_gaol.js`, 50 × 42): an island in a black mere, a causeway from the south shore to the gate,
  the curtain wall, ward-stones glowing at night, the cell blocks, the chapel, the Workhouse where the prisoners make
  the gear, the wardens' lodge, the yard. Hallowmark's own gaol pieces wait for art (`has`; low walls, an arch,
  slate house backs and plain stones stand in).
- **Five skirmishes** (`MISSIONS2`): **the Truce-Stone** (the border patrol), **Sedgecombe Green** (Captain
  Isembard Thorne), **the Witch-Finders' Road** (night: Witch-Finder Roderick Vane's column with a prison cart),
  **the Causeway** (night: Sergeant-Warden Margery Pike at the gate) and **the Yard** (Gaol-Master Obed Ketch).
  Zeal 2+ makes the last three a level harder (`angry`); mercy 2+ makes the prisoners rise in the Workhouse and keep
  two wardens busy in the Yard (`uprising`). The Prefect still calls at mercy 2.
- **Choices:** break up the truce-stone or leave it; **Nettle**, a hedge-witch's daughter of eleven whose fever lit
  the room, to the Prefect (the Dominion drafts every mage, as it drafted you) or hidden in a wagon east to Hollin
  (the orcs take in strays); the prison cart's three wizards into Dominion irons or freed.
- **Endings** (`finalChoice2`, the prisoners of Stillwater): **New Chains** (hand them to the Prefect: the Workhouse
  makes silence staffs for the Dominion now), **The Open Gaol** (break the ward-stones and open the cells; you're
  stripped of your rank) or, at mercy 3+, **The Wardbreaker** (lead them out yourself, west to the sea and Albra).
- **Tests:** `FrontLines._act2()` (as if Act I ended in chains), then `_go(i)`.

The wider politics this fits are in `docs/world-design.md`, "The Mainland's politics".

## Act III: the Greatspine (as built, November 2026)

The user's brief: **due to hubris the Dominion sends a sortie through the mountains to establish a foothold in the
country on the other side**, the magitech country (the **Concord**, `docs/world-design.md`). It's the final act,
and **it goes wrong for the Dominion on purpose, though hopefully not for you**: monsters in the mountains, a
**trapped battlescape**, an **ambush by the deep dwarves**, then a **cutscene where a magical earthquake trap sends
most of the army down a ravine**. You and the Prefect survive; **he blames you** and you fight it out in squads. Win
and **you escape through the mountains to the Concord**.

- **When:** after Act II's **New Chains** or **The Open Gaol** (`ACT3_AFTER`: you're still the Dominion's; the
  Wardbreaker has deserted), the camp offers 📜 **Act III: the Greatspine** (`startAct3`, `act: 3`, `MISSIONS3`;
  Act II's ending is kept as `act2`). The Prefect leads the sortie himself, so the credit isn't wasted on a general.
- **Two maps** (`tools/mapgen/spine.js`, one generator): **the Greatspine Pass** (`spine_pass`: a track winding south
  through boulders, rock spires and snowdrifts; the Scree and the Rune Stair, two open stretches) and **the Deepgate
  Gorge** (`spine_gorge`: the track along a ravine's lip, the Spinewater far below, the sortie's camp, the ledge
  looking down on the Concord). Snow falls; the rock either side is walled off (`blocks`).
- **Traps** (in `js/field_battle.js`, any field battle: `o.traps` `[{tx, ty, kind}]`, `o.trapTeam`, `TRAPS`):
  rockfall (9, a blow), rune-mine (8 magic and a 35% Silence), snare (4 and rooted next round). Hidden until a
  wizard of the trapped side comes within `TRAP_SENSE` (2.5) tiles, then a pulsing rune ring; your side's moves
  step round traps it has seen (`reach`). One springs on whoever steps on or through it (`movesDone`); a trap
  never kills (it leaves at least 1 HP). The Rune Stair scatters 16 at random each try (`trapsFor`).
- **Four skirmishes:** **the Scree** (stonewakes and shard-wights getting up out of the rock, mountain goblins),
  **the Rune Stair** (a crystal wight, a wight and goblins on the trapped shelf), **the Deepgate Ambush** (dusk:
  deep dwarves from the rocks on both sides, Thane-Warden Ostra Gloomhelm), then **the quake** (`quake`, `QUAKE`:
  four pages, and on the third the map shakes for four seconds (`api.scene` with `shake`) with the Delve's cave-in
  and tremor sounds), and **the Prefect's Reckoning** on the ledge (the Prefect and four Prefecture guards).
- **The deep dwarves' look** (the user: "the pale hooded ones" of the old Moriquende Mardi, its **Mole** faction): pale lilac-white skin, pink eyes, black or grey hair, pointed hoods (the men's drab grey or brown, the women's bright; the old game recoloured a white template, so white is rare), nobles black with a jewelled clasp and the hood's top stiffened into a tricorn (the user's favourite), the king a gold circlet as well, often a cloth face-mask. The Thane-Warden wears a noble's black hood; Corra a bright blue-green one.
- **Fighters:** `deep_warden` (Shield Wall, rune-mail 25% off magic), `deep_bolter` (At Range, rune bolts unravel 6),
  `deep_delver` (Long Reach, a war-mattock), all drawn dwarf-height; `prefect` (Long Reach, HP 56, a Stillwater
  silence staff, a warded vest 30%, 2 potions). Stand-in art (`js/placeholders.js`, docs/art-prompts.md 1f). The
  monsters are the Delve's stonewakes and wights (`mine_*`) and the Moriquende's goblins.
- **Choices:** at the Rune Stair's warning stone, say nothing or tell the Prefect to his face it's a trap; after
  the ambush, **Corra**, a young deep-dwarf trap-warden with a broken leg: hang her as the Prefect wants, or splint
  her leg and let her go. On the ledge: leave the Prefect to the mountain, or send him north to tell Varrow.
- **Endings:** **The Deep Stair** (you spared Corra: she opens a hidden door and leads you down inside the mountain
  to the Concord) or **The Far Side** (four days down the ice the hard way). Either way you reach the Concord.
- **Tests:** `FrontLines._act3()` (as if Act II ended in New Chains), `_go(i)`; `FieldBattle._traps()`.
- **Closing on an act's ending:** winning an act's last skirmish moves `step` past the end before its ending is chosen, so a game closed on that choice (`finalChoice`, `finalChoice2`, `finalChoice3`) used to break the camp for good (`list(s)[s.step]` undefined). Now `decisionDue` spots it and the camp offers 📜 After <skirmish>: decide, which asks the choice again.
- **Opening a Front Lines save another way:** Load Game or Test → Explore on a save that has `quests.front` and stands on one of the campaign's maps (`FRONT_MAPS` in `js/explore.js`: `tusk_`, `hallow_`, `spine_`) starts the campaign too (`startFront`). Before, it opened as a plain Explore game: an empty March, since the squad and the foes only stand on the map during a skirmish, and no camp.

## Later: the Front Lines in the open world (the user's plan, not built)

- **Press gangs:** journey into the Brazen Dominion and you're often set on by press gangs. Lose to one and you're
  **Conscripted**: the three-act campaign starts from there.
- **Side with the orcs in Act I** (the Turned Coat) and you escape into the Tuskholds, free to explore unharassed,
  and on to Wyrmreach, the dragon country.
- **The Wardbreaker** leaves Hallowmark open to you once the prisoners have reached Albra, but it's dangerous:
  **witch-finders** roam it, and if they beat you, you're sent to a magical prison, and must **escape in a
  minigame**.
- The Concord, where Act III ends, is the way on into the south.

## Still to do

- Art: the Tuskholders' soldiers, war-boars and buildings (above); Prefect Sallow's portrait; Brazen Dominion
  conscripts in brass and crossed hammers.
- Reaching it from the story (a Dominion recruiter in Gilden? the Mainland isn't built yet).
- Hallowmark's own art (above), and a Brazen Dominion conscript look.
- More skirmish types: hold a point for N rounds, escort, rescue; objectives beyond "last side standing".
- Orc morale: smallholders who break and run when their warden falls.
- Squad control: per-unit orders, or moving them yourself.

## The user's art (December 2026)

Every Front Lines figure now has the user's art (`sprites/frontline/source/`, cut by `python3 tools/cut_frontline.py`
into `sprites/frontline/<id>.png` and `portraits/small/<id>.jpg`; `fighters.json` points at them): the Tuskholds'
warrior, spearman, hunter, Hold-Warden, smallholder and the war-boar (so the boars now join the fights that call
for them, `needsArt`); Hallowmark's warden, captain and crossbowman; the deep dwarves' warden, bolter (kneeling, so
drawn at `spriteHeight` 0.64), delver and **the Thane-Warden** (`deep_thane`, a new fighter with the warden's
numbers, HP 46: a noble's black tricorn hood and a great hammer, who leads the Deepgate Ambush); and Prefect Sallow,
full figure and a head-and-shoulders portrait (`portraits/prefect.png`, his face on the Prefect's speeches,
`PREFECT_FACE`). The deep dwarves' drab hoods are the men's, so their generated names are men's.
The Stillwater Gaol's own pieces (sheet 40, `ruins40`: curtain wall, gatehouse, cell block, ward-stone, the
Workhouse, which opens into a forge room) replace its stand-ins. The Tusk March's pieces (sheet 39, `ruins39`)
are in all three Tusk maps: farmhouses, sties, pigs and boars in the Holdings with Hollin Hold's palisade down the
east edge and its gatehouse (`tuskGate`, not in the brief) shut across the March Road; staggered breastworks, tents
and war-totems on the Mire's Tuskhold line; way-markers in the Scrub. The Greatspine's (sheet 41, `ruins41`) are in too: the TURN BACK stone on the Low Pass,
three spent trap-plates in the Rune Stair's floor (lore `trap`), the hold's hidden door in the Deepgate Gorge, and a
sensed rune-mine in a field battle now shows its carved plate under the glowing ring (`api.piece`).
