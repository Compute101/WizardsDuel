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
wider politics (Stillmark, Wyrmreach, the deep dwarves, Albra) are in `docs/world-design.md`, "The Mainland's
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
  in with the Moriquende's raider orcs until their art arrives (`js/placeholders.js`, docs/art-prompts-archive.md).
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

## Act II: the Stillmark war (as built, November 2026)

The user's idea: **beat the orcs and the Dominion gets carried away and attacks Stillmark.** "Beaten" means the Dominion makes a territorial gain and scores a victory, not that the orcs are defeated (the user, later): emboldened, it attacks Stillmark over **a slight** (Stillmark's envoy wouldn't stand for the Creed at the victory feast in Varrow, and a Hale broadsheet called the Tusk March "a squabble over pigsties"). Stillmark hates
wizards and shuts every one it finds in **magically warded prisons** (like Spellhold in Baldur's Gate II), where
they're **forced to make weapons effective against magic**: silence staffs, potions (Stillmark doesn't mind magical
artifacts, being objects it controls, unlike wizards: a bit hypocritical), magic-resistant armour and enchanted
crossbow bolts. Its squads have **soldiers with silence staffs and potions**, and **captains in magical armour**.

- **When:** after an Act I ending where the Dominion wins its ground on the March, the Tuskholds pushed back but not defeated (**Hammer of the March** or **The Spirit-Speaker Goes
  Home**, `ACT2_AFTER`), the camp offers 📜 **Act II: the Stillmark war** (`startAct2`): Act I's ending is kept as
  `act1`, the squad comes with you healed, and zeal, mercy and notes start again (`act: 2`; `list(s)` gives the
  act's skirmishes, `MISSIONS2`). The Truce and the Turned Coat don't lead there: the Dominion never won.
- **Stillmark's gear** (`gear` on a fighter in `fighters.json`, read by `gearOf`; `HALLOW_GEAR`,
  `addStartingGear`, `silenceStaffHit` in `js/duel/fighters/gear.js`):
  - **Silence staff** (`silence {pct, rounds}`): an Attack of his that lands Silences a wizard (Mordant's curse:
    their spells fail `pct` of the time). 35% until the next round's end (`rounds` 2, as effects tick at round end):
    at Mordant's 50%, a lone wizard beat a warden, a crossbowman and a captain only 45% of the time (against 91% for
    a soldier, an archer and a knight); at 35%, about 56%. Fighters (your conscripts) aren't affected.
  - **Potions** (`potions n`, `potionHeal` 35% of max HP): below `potionAt` (45%) HP he drinks one behind a Guard
    instead of fighting (`fighterAIChoose` → `executeAction`'s Guard).
  - **Enchanted bolts** (`unravel n`): a bolt that lands also unravels n from a magic ward (`elemWardDispel`; a seal
    takes it). Silence and bolts work on any landed blow, melee or shot.
  - **Warded plate** (`magicResist pct`): a `resist` effect, `magicOnly`, of kind `gear` so no dispel strips it.
  - **Runed blade** (`blade {dmg, elem}`, the captain's: 2 Arcane; `runedBladeHit` in `js/duel/fighters/gear.js`): every swing
    that reaches also cuts `dmg` magic that only a ward stops: a Guard turns the steel but not the runes, a skin
    soaks only the blow, and a dodge, Vanish or Foresight means the swing never reached. The AI wards against it
    in a fight of all blows (`aiBladeWard`, `AI_ENCOUNTER.bladeWard` / `bladeWardHp`). A lone wizard is meant to
    struggle against Stillmark's anti-magic squads (the user's): against a warden, a crossbowman and a captain
    about 33% (without the blade about 55%).
- **Fighters:** `hm_warden` (Long Reach, HP 30, atk 4, silence staff, 1 potion), `hm_crossbow` (At Range, HP 22,
  atk 5, bolts unravel 8, 1 potion), `hm_captain` (Shield Wall, HP 46, atk 6, runed blade 2 Arcane, warded plate 40%, 2 potions). They
  stand in with the halberdier, archer and knight (`js/placeholders.js`, docs/art-prompts-archive.md).
- **Two maps:** **the Hale Marches** (`tools/mapgen/hallow_march.js`, 54 × 38): Sedgecombe, a tidy, pious border
  village on the Hale Road (slate houses, the green and its well, the Chapel of the Still Flame, the witch-finders'
  gallows and notice board), barley fields, woods, and the Dominion's camp in the east. **The Stillwater Gaol**
  (`tools/mapgen/hallow_gaol.js`, 50 × 42): an island in a black mere, a causeway from the south shore to the gate,
  the curtain wall, ward-stones glowing at night, the cell blocks, the chapel, the Workhouse where the prisoners make
  the gear, the wardens' lodge, the yard. Stillmark's own gaol pieces wait for art (`has`; low walls, an arch,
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
  silence staff, a warded vest 30%, 2 potions). Stand-in art (`js/placeholders.js`, docs/art-prompts-archive.md). The
  monsters are the Delve's stonewakes and wights (`mine_*`) and the Moriquende's goblins.
- **Choices:** at the Rune Stair's warning stone, say nothing or tell the Prefect to his face it's a trap; after
  the ambush, **Corra**, a young deep-dwarf trap-warden with a broken leg: hang her as the Prefect wants, or splint
  her leg and let her go. On the ledge: leave the Prefect to the mountain, or send him north to tell Varrow.
- **Endings:** **The Deep Stair** (you spared Corra: she opens a hidden door and leads you down inside the mountain
  to the Concord) or **The Far Side** (four days down the ice the hard way). Either way you reach the Concord.
- **Tests:** `FrontLines._act3()` (as if Act II ended in New Chains), `_go(i)`; `FieldBattle._traps()`.
- **Closing on an act's ending:** winning an act's last skirmish moves `step` past the end before its ending is chosen, so a game closed on that choice (`finalChoice`, `finalChoice2`, `finalChoice3`) used to break the camp for good (`list(s)[s.step]` undefined). Now `decisionDue` spots it and the camp offers 📜 After <skirmish>: decide, which asks the choice again.
- **Opening a Front Lines save another way:** Load Game or Test → Explore on a save that has `quests.front` and stands on one of the campaign's maps (`FRONT_MAPS` in `js/explore/trials.js`: `tusk_`, `hallow_`, `spine_`) starts the campaign too (`startFront`). Before, it opened as a plain Explore game: an empty March, since the squad and the foes only stand on the map during a skirmish, and no camp.

## Later: the Front Lines in the open world (the user's plan, not built)

- **Press gangs:** journey into the Brazen Dominion and you're often set on by press gangs. Lose to one and you're
  **Conscripted**: the three-act campaign starts from there. Drafted in detail below ("Plan: getting there from
  Albra").
- **Side with the orcs in Act I** (the Turned Coat) and you escape into the Tuskholds, free to explore unharassed,
  and on to Wyrmreach, the dragon country.
- **The Wardbreaker** leaves Stillmark open to you once the prisoners have reached Albra, but it's dangerous:
  **witch-finders** roam it, and if they beat you, you're sent to a magical prison, and must **escape in a
  minigame**.
- The Concord, where Act III ends, is the way on into the south.

## Plan: getting there from Albra (December 2026, a draft to agree, not built)

The user's idea: work the Front Lines into the real game. You sail from Gilden to the Dominion, and on the way
press gangs come after you. This section turns the "Press gangs" bullet above into steps. **Open questions are
marked ❓**; each has a suggested answer the user can overrule.

**Decided (the user, December 2026):**
- **No airships.** The gnomes keep well away from the Dominion for fear of being conscripted themselves (an air mage
  who can hold up an airship is just what its armies want), so the only way there is by sea. Their airships fly
  the Long Loop instead, through the Concord and the Tuskholds (`docs/world-design.md`; the Sky Office's fares in
  `js/explore_gilden.js` changed with it).
- **Both ways in:** pressed by a gang, or signing up with the recruiter, who then ships you to the front free.
- **Notice always catches you in the end.**
- **Albran companions stay in Albra.** The user wants a reason to pick different companions: some are with you
  in Albra, others only on the Mainland. They all head for Corvanthe in the end, to go into the Wound together,
  but that's a later chapter.

### The route

**Gilden → (by sea, 5 days) → Brassmouth → (the Brass Road, 3 days) → Varrow → (the March Road, 2 days) →
Steppegate, the Tusk March front.** All of this is already on the sketch (`docs/world-map.html`: Brassmouth,
Varrow, Steppegate), and the Narrows Office already quotes Brassmouth (3 crowns 10 shillings, 5 days, "they
draft wizards there, mind"; `SAILINGS` in `js/explore_gilden.js`, greyed out today). The press gangs live along
it, so the danger grows the further in you go:

| Leg | Where the press gangs are | How it plays |
|---|---|---|
| **At sea** (Gilden → Brassmouth) | a Dominion **pressing cutter** stops the ship and comes aboard to take "Creed-subjects who owe service" (real press gangs did this to merchant ships) | the voyage plays out like a road journey on a new **Mainland sea chart**: the ship's mark crosses the Wolf Sea a leg a day, each leg can roll an event (cutter, Varg raiders, a storm, quiet ones) |
| **Brassmouth** (the port) | a press gang drinks in the dockside tavern: the **Brass Shilling** trick (a coin in your tankard: drink it and you've "taken the Creed's coin") | a walkable port map with a tavern, the Prefecture's customs shed, a recruiter, a ship home |
| **The Brass Road / March Road** | gangs on the road and at waystations, worse at night | the existing road system (`js/explore_road.js`) with a new region `dominion` |

### How a press gang meeting goes

Every meeting offers the same few ways out, so the player learns them:
- **Show your papers.** A Gilden house's **letter of passage** (new: bought or earned from a house you're
  Trusted with, `docs/gilden-design.md`, standing) makes most gangs let you by: the Dominion doesn't want to
  annoy its quintessence sellers. The better the standing, the better the letter. Not every gang reads.
- **Hide what you are.** Stow the staff (a quick check, better with a cloak or a Gilden disguise; a fail means
  they've seen a wizard, and a wizard is the prize).
- **Pay them off.** Shillings, more each time, and more for a wizard.
- **Fight.** A field battle on `bt_road` / `bt_deck` (`fightAway`), the gang being Dominion conscripts in brass
  with a **press sergeant** and, deeper in, a Prefecture **silence-staff** man (Stillmark's gear already does
  this, `HALLOW_GEAR`). Winning keeps you free but raises **Notice** (below).
- **Run** (as on the road).

**With Malachar or Frederick in your party** (the user's, December 2026), a press gang in the Dominion knows who
travels with you: the sergeant salutes, apologises for troubling the Battle-Mage's (or the Black's) company and
lets you by. No choice, no fight, and no Notice raised. In practice that's only after the Chains (Malachar) or New
Chains (Frederick) endings, when they've joined you; it makes going back into the Dominion easy for a loyal
captain, which is the point.

**Losing a press-gang fight, or failing the tankard trick, means you're Conscripted:** the Front Lines' Act I
starts, in your real save, with your own hero, on the Tusk March.

### Notice (so it can't be dodged for ever)

Each gang you beat or slip raises the Prefecture's **Notice** of you (saved, `quests.front.notice`). Higher
Notice means more gangs, stronger ones, and at the top a set piece: **Battle-Mage Malachar** himself comes with
a full squad, on the battle screen like Ashgrove's finale (`screen:'duel'`), and he is meant to win. The point is
that the Dominion is a place you can visit but not wander for long; going home lowers Notice again.

### Signing up instead

A **Dominion recruiter** in Gilden (on the quay by the Narrows Office, a brass-buttoned officer) offers a
battle-mage's commission for good silver and free passage (decided: they carry you to the front for nothing, on a
Dominion troopship, so no press gangs on the way). Signing skips the press gangs and starts Act I
straight away, with a little more pay and a little less of the Prefect's suspicion (decided: `zeal` +1 at the start).
The player who signs is choosing the Dominion's side up front; the story then works to change their mind.

### Companions: two sets (decided)

Albran companions (Sylvara, Durin, Wil / Nell, Clemency…) **don't cross the Narrows**: they stay in Albra and
you're on your own when you sail. The Mainland has **its own companions**, met there, who in turn don't come back
to Albra with you (until the Corvanthe chapter, when everyone you've gathered converges on the city to go into the
Wound). So who you can take depends on which side of the Narrows you're on, and picking them is a real choice.

- **Saved as one list, with a home:** each companion in `allies` gets `home: 'albra' | 'mainland'`; the satchel's
  Companions tab shows those on your side and lists the others as "waiting in Albra" / "on the Mainland"
  (greyed out, with a line on where they are). Crossing the Narrows swaps who walks with you.
- **Mainland companions from the Front Lines** (candidates, ❓ for the user): the **best surviving conscript** of
  your squad (the one who lived through the most, by name), **Nettle** the hedge-witch's daughter (Act II), a
  **Tuskhold companion** after the Turned Coat (a hold-warden or one of Urzog's apprentices), **Corra** the deep
  dwarf after the Deep Stair (Act III), and **Rook**, if the pressed-friend hook is used.
- **In the campaign itself** your squad is your company; Mainland companions you already have could join the squad
  as extra seats (❓ or stay out, since you were pressed alone).
- **The whole companion plan** (what they do on the map and in fights, never dying, homes, regard, and which
  ending gives which companion) is `docs/companions-design.md`.
- **Letters home:** Albran companions write now and then while you're away (flavour, and a reminder they're
  waiting).

### What happens to your things when you're conscripted (decided)

The Prefecture takes your **purse, potions and quintessence (spill)** "into safe keeping": given back if you leave
on good terms (a discharge, or an ending where you served), lost if you desert or turn coat. Your horse stays at
the Salt Purse's stable. Your own wizard, HP, magic and wounds carry on into the squad battles (one HP pool, as the
Moriquende and the Delve do). Too-tired rules apply in camp too, and a night in camp counts as sleep. If you signed
up, you keep everything.

### Getting home

Each act's ending becomes a way back, so the campaign is a chapter, not a trap:
- **Act I – Turned Coat** (you side with the orcs): you escape into the Tuskholds (later: explore them and
  Wyrmreach); for now, a Tuskhold boat takes you home to Gilden from Tuskhaven.
- **Act I – Chains / Spared** (you serve): Act II offered as now; or (decided) take your discharge, sail home from
  Brassmouth with your pay.
- **Act II – the Wardbreaker:** you get the prisoners to Albra yourself (the Pale of Ferryhythe, or Crake's
  Kittiwake: a reason to run the Narrows again).
- **Act III – the Deep Stair / the Far Side:** the Concord's coast, a ship home.

Rewards on the way home (pay, a topper or Dominion brass trinket, and for the orc endings a Tuskhold
companion?) go through the usual `earnTopper` and companions.

### Who points you there (story hooks)

- The **Narrows Office** sells the ticket (buttons no longer greyed out for Brassmouth).
- **Thessaly** (her house trades with the Dominion), **Joss Hale** or a gleaner in Hollowmere tells of wizards
  pressed in Brassmouth; a **letter from Rook** (decided), the Wrenford student who was pressed, is the personal
  hook: go and get them out, and they turn up in your squad.
- **Frederick and Malachar** both serve the Dominion. Frederick is met in Brassmouth (decided) as a selfish
  enforcer, not a friendly face. **He doesn't believe in the Creed** (the user's): he's using the Dominion to feed
  his own lust for magical power, and it uses him because he gets results. He doesn't care what you think of the
  Creed so long as you're useful to him, so a loyal player gets on with him well enough.

### Build order

1. **The voyage:** a **Mainland sea chart** (a second world map, `maps/world_mainland.json`, drawn by `WorldInk`
   like Albra's: just the Wolf Sea's south coast, Brassmouth, Varrow, Steppegate at first), passage from the
   Narrows Office, the recruiter's free troopship, the journey run by the road code at sea (`ROADS` entries with `region:'sea'`, a sea `THREATS`
   table: pressing cutter, Varg raiders through `Sailing` or a deck fight, storms, quiet things). Arriving drops
   you in Brassmouth.
2. **Press gangs:** the meeting dialog (papers, hide, pay, fight, run), the fight on `bt_deck` / `bt_road`, the
   press sergeant and Dominion conscript fighters (stand-in art registered in `js/placeholders.js`), Notice, and
   **Conscripted → `startFront()` in the real save** (dropping the separate Test slot's assumptions: the camp
   needs to know it's a real game and how to leave).
3. **Brassmouth:** a walkable port map (generator from Gilden's harbour pieces until its own art; the Brass
   Shilling tavern, the recruiter, the Prefecture's customs shed, a ship home), and the roads to Varrow and the
   front (Varrow can be a stop with no map at first, like Stonedeep).
4. **Getting home** from every ending, with rewards and the possessions rule above; **companions by side of the
   Narrows** (`home` on each ally, the satchel's two lists) and the first Mainland companions from the campaign.
5. **Hooks:** the recruiter in Gilden, the letter from a pressed friend, Frederick in Brassmouth.
6. Later: walking Varrow, the Tuskholds after the Turned Coat, Stillmark's witch-finders and the prison escape.

### Art it will want

A Dominion press sergeant and press-gang men (brass, the crossed hammers, cudgels and nets), a recruiter, a
pressing cutter (sheet 31's ships recoloured would do as a stand-in), Brassmouth's buildings (brass-roofed,
severe, the Creed's banners), and the sea chart's coast. Prompts go in `docs/art-prompts.md` once agreed.

### Answered (December 2026)

1. **What's taken when you're pressed:** purse, potions and quintessence, held "in safe keeping" (above).
2. **When:** after Finals, when the Narrows Office starts selling passage to Brassmouth.
3. **The sea fight:** a deck fight when the press cutter boards (`bt_deck`), and the sailing minigame as an
   optional "outrun her" choice.
4. **Mainland companions:** as `docs/companions-design.md`'s endings table, with **Rook** as the pressed friend
   whose letter brings you (he turns up in your squad). Mainland companions you already have join the squad as
   extra seats in later acts. **Later acts split the companions into groups and the story switches between them,
   in the manner of Final Fantasy VIII** (a planned structure, not built; to be designed with the later acts).
5. **Signing up** gives `zeal` +1 at the start.
6. **Discharge after Act I** (Chains or Spared): yes for now. The plan is that you're then free to roam the
   orcish lands (the Tuskholds; open to everyone after Finals now, below).
7. **Frederick** is met in Brassmouth as a selfish enforcer; if you're loyal he doesn't care. He uses the
   Dominion for his own lust for magical power, and it uses him because he gets results.
8. **Malachar or Frederick in your party:** Dominion press gangs apologise and let you by (above).

**The Tuskholds are open after Finals** (the user, December 2026, changing the earlier rule that they stayed locked until
the campaign was done): by the Red Wallow's boat or the airship to Grukmoot. Only the road across the front, from the
Dominion, is shut until the campaign is completed. So you may have met the Tuskholders as friends before you're made to
fight them, and a few lines should notice (`docs/tuskholds-design.md`, "Getting there").

## Music (as built, December 2026)

One theme an act (`tools/music/front_lines.py`, `audio/front_lines/<act>.mp3`), looping on that act's maps; fights
play the battle theme as everywhere. Two tunes tie them together: **the Creed**, the Dominion's brass march on
one hammered note, and **the Home Song**, the Tuskholders' tune about a smallholding.

- `tusk`, the Mire, the Scrub and the Holdings: the two tunes meet across the line, and only the Home Song is left
  in the smoke.
- `still`, the Hale Marches and the Gaol: the Still Flame's hymn, phrases silenced by a staff's knock, Nettle's
  lullaby, then the hymn over the Creed's marching drum.
- `spine`, the Pass and the Gorge: the deep dwarves' chant, a quake that breaks the Creed, and the Home Song heard
  from the far side of the mountains.

## Still to do

- Art: the Tuskholders' soldiers, war-boars and buildings (above); Prefect Sallow's portrait; Brazen Dominion
  conscripts in brass and crossed hammers.
- Reaching it from the story: see "Plan: getting there from Albra".
- Stillmark's own art (above), and a Brazen Dominion conscript look.
- More skirmish types: hold a point for N rounds, escort, rescue; objectives beyond "last side standing".
- Orc morale: smallholders who break and run when their warden falls.
- Squad control: per-unit orders, or moving them yourself.

## The user's art (December 2026)

Every Front Lines figure now has the user's art (`sprites/frontline/source/`, cut by `python3 tools/cut_frontline.py`
into `sprites/frontline/<id>.png` and `portraits/small/<id>.jpg`; `fighters.json` points at them): the Tuskholds'
warrior, spearman, hunter, Hold-Warden, smallholder and the war-boar (so the boars now join the fights that call
for them, `needsArt`); Stillmark's warden, captain and crossbowman; the deep dwarves' warden, bolter (kneeling, so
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

## How hard the skirmishes are (31 December 2026)

`node tools/qa/strength.js front <mission> [n] [conscripts' xp]`: a new graduate and four conscripts, no companions, no zeal
or mercy, the AI playing you too, 6–8 fights each (±20%). Armour had made the last fights of Acts I and II far too hard;
the techniques hardly mattered (with `plain`, which takes them away, those came out the same).

| Act I | won | Act II | won | Act III | won |
|---|---|---|---|---|---|
| Over the Top | 6/6 | The Truce-Stone | 6/6 | The Scree | 5/6 |
| The Bone Redoubt | 6/6 | Sedgecombe Green | 5/6 | The Rune Stair | 6/6 |
| The Thornwood | 6/6 | The Witch-Finders’ Road | 5/12 → 5/8 | The Deepgate Ambush | 6/6 |
| The Greywater Ford | 6/6 | The Causeway | 8/12 | The Prefect’s Reckoning | 6/6 |
| The Smallholdings | 6/6 | The Yard | 1/12 → 5/8 | | |
| The Spiral Shrine | 5/12 → 5/8 | | | | |
| The Hollin Road | 2/12 → 6/8 | | | | |

Eased by levels, not numbers of foes; on the Hollin Road a smallholder also stands where the second hold-warden did.

**Again after the wider techniques** (Protect and Taunt for everyone from Veteran, one per weapon): the Spiral Shrine 5/8, the Hollin
Road 4/8, the Witch-Finders' Road 7/8, the Yard 4/8, the Causeway 5/6, the Bone Redoubt 5/5, the Deepgate Ambush 4/5, the Reckoning
6/6. No different, so nothing was retuned.

**And with a physical technique at Veteran and Champion** (the squad's own and the foes', at random): the Spiral Shrine 5/7, the
Hollin Road 11/13, the Yard 8/20 (the hardest), the Causeway 5/6, the Reckoning 5/5. Nothing retuned.

**After the weapon pairs were tuned:** the Spiral Shrine 6/7, the Hollin Road 10/14, the Yard 7/16, the Causeway 11/19, the
Reckoning 7/7. Nothing retuned.
