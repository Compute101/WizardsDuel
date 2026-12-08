# King Badgers (and the deep dwarves' moles)

The user's King Badgers from their old game *Moriquende Mardi* (`Compute101/moriquende-mardi`: `KingBadger.java`,
`BadgerColors.java`, `Attributes.java`'s `badgerBonuses`), brought into this world. Planned, not built.

## The user's picture (November 2026)

- **Where they belong:** in an **established hold** (Anvilmoot), not a starting fortress (they're unusual; they don't fit the
  Stoneheart Delve, which starts from nothing). Albra's dwarves (the old game's Metal dwarves) ride them.
- **Where they come from:** **the Greatspine**, the Mainland's great range. Giant badgers live wild there too
  ("I don't want Albra dwarfs to have all the fun"). Albra's first King Badgers were **brought over from the Spine
  as young, with difficulty**.
- **Not a fight with Albra's dwarves:** they're friends. The badgers could still be a **boss battle**, but not
  against their riders.
- **A hold that breeds and rears them:** a minigame for breeding and rearing the badgers. Sometimes they **get
  loose, fight each other or go wild**, and you have to calm them: by fighting them down, or something less
  violent.
- **The deep dwarves' answer:** a **giant mole**. The deep dwarves are hostile to any outsiders, so if you ever go
  to their holds, you fight them, moles and all.

## What the old game had

- **King Badgers** (`Species.KingBadger`): huge badgers with a wooden two-seat saddle frame (`KBChair1`), two dwarf
  riders (`Mounter` front and back), a bite as their weapon (`BadgerBite`). Ridden by the Metal dwarves.
- **Nine coats** from **two genes** (no breeding code; the coat is a pair the old game rolled at random):
  - **Colour:** **White** (bravery ×1.5), **Silver / Blue / Grey** (endurance ×2: Silversoot, Bluesmoke,
    Greytinder), **Gold** (spirit 50: magic).
  - **Pattern:** **Soot** (strength ×2, wits ×½), **Smoke** (swiftness ×2, strength ×½), **Tinder** (wits ×2,
    swiftness ×½).
  - Whitesoot, Whitesmoke, Whitetinder, Silversoot, Bluesmoke, Greytinder, Goldsoot, Goldsmoke, Goldtinder.
  - Colours (`BadgerColors`): the stripe, belly, back and hair recoloured; gold coats have yellow stripes, Bluesmoke
    blue-grey hair, the tinders brown bellies.

## Decided (the user, November 2026)

- **The hold: Anvilmoot**, the greatest of the three Anvilfells holds and the one the range is named for: the
  place to show off something as unusual as King Badgers. (Stonedeep is the Delve's hold, Durin's, the oldest and
  deepest; Coldforge the sea-facing one. `docs/mine-design.md`, "The three holds".)
- **Art: a sprite per pattern, colours by recolour.** Three badger sprites, one for each pattern (**Soot**,
  **Smoke**, **Tinder**), drawn in neutral greys; the coat's colour (**White**, **Silver / Blue / Grey**,
  **Gold**) is a colour replacement at runtime, like the old game's `BadgerColors` (stripe, belly, back and hair
  swapped) and the hero creator's recolours. So nine coats from three pictures (plus a cub and the saddle frame).
- **Breeding and rearing happen on the map** (the walkable Explore map of Anvilmoot's pens): you go to the pens,
  pair badgers, see to the cubs. No separate screen.
- **Badger trouble is fought on the battlescape** (a field battle, `js/field_battle.js`), but you **don't fight
  the badger**:
  - Each badger has a **secret favourite element**, which you have to learn.
  - You calm it by **casting spells**, not at it: its favourite soothes it.
  - The **opposite** of its favourite sets it off (`opposedElem`): it's **engaged** and attacks you for a while.
  - You shouldn't hit back. You protect yourself with a skin on yourself (**Steelhide**, or Durin's
    **Stonehide**), so its blows don't hurt too much.
  - So it's a puzzle of reading the badger, not a fight: try elements, watch how it takes each, avoid the one
    that sets it off, keep your skin up.

- **Riding:** no player-ridden badger art (the user doesn't want to draw it); only if it can be done easily from the
  sprites we have (e.g. the hero's sprite drawn seated on the riderless badger and its saddle frame, as the
  lectures seat a wizard by cropping their figure, `SEAT_CROP`). Calming badgers **earns a good name with the
  Anvilmoot dwarves** (a standing, like Gilden's houses).
- **A badger's favourite element: nature and nurture.** Each breed (coat) has a favourite most of its badgers
  share; some badgers don't, with their own instead. So the breed is a good first guess and a badger can still
  surprise you.
- **Breeding:** put a boar and a sow in the same pen, go away, come back later (in game days). The cub's coat
  comes from its parents (one colour, one pattern).
- **Rearing, a bit Tamagotchi:** keep cubs with their mother; if one gets sick, give it a potion; bring food and
  water; muck out the stables. What a giant badger eats: **giant worms**, which Anvilmoot farms too (a worm
  farm by the pens). Neglect shows: a hungry, dirty or sick cub is unhappy, and an unhappy badger is the one that
  gets loose or goes wild.
- **The wild Spine King Badger is a real fight** (a boss): these are wild badgers. The Greatspine is 8+ only:
  a profile under 8 never goes there (Explore's `KID_MAPS` keeps little explorers to Wrenford, Hollowmere, the Road,
  Gilden and Elfhome).
- **The deep dwarves' giant moles** are all three: **ridden** (mole cavalry), **wild** in the deep places, and
  **set loose** on intruders when one is too fierce to tame.

- **A calmed badger shows it with VFX** (an effect over it, not a pose to draw).
- **A cub takes a real-world week to grow up.** Care for it **every day** for a good result, but no more than
  about **10 real-world minutes a day**: feed it, water it, muck out, keep it with its mother, a potion if it's
  sick. So it runs on the real clock (the save keeps the date of each day's care), not the game's day and night.
- **Anvilmoot's map is built** (December 2026, `tools/mapgen/anvilmoot.js`): the pens are in its west (stable,
  paddock, cub stalls with straw and mud pens, the lodge, the worm farm), with the Badgermaster, the groom and a
  rider standing there. The rearing is built (see As built); calming on the battlescape is next.

- **What a grown badger is for** (and the breed matters): the dwarves use them as **work animals** (hauling ore
  carts, timber, loads), **ride them into battle** (the riders' two-seat saddle frame), or keep one as **a mount for
  a rich or noble dwarf**. The breed suits each: the strong **Soots** for work, the quick **Smokes** for battle,
  the clever **Tinders** for a noble's mount (a sketch from the genes' strength, speed and wits; to agree), and the
  colour on top (bold Whites, tireless Silvers / Blues / Greys, magical Golds).
- **Trust: care builds it, neglect costs it.** Miss a day and the cub can **fall sick and be neglected**, and it
  hasn't learned to **trust** you, so it **won't do what you want**: lead it to another pen and it **refuses to
  move**; it won't let dwarves ride it or carry their loads (or you, if riding is ever done). A badger's trust is
  what makes it worth anything to the hold, so it's the measure of how well you reared it.

- **Winning trust back: patience first.** Trust lost is won back mainly by **time spent with the badger**: miss
  a day and the next day's care takes longer (the 10-minute day stretches to make it up). Its **favourite
  element** is a trick to speed that up: cast it near the badger and it settles.
- **Every badger in the pen sees the spell.** Cast a badger's favourite where another badger in the pen has that
  element's opposite as *its* favourite and you set that one off. So a pen of badgers with clashing favourites
  needs splitting into **separate pens**, while every cub still needs its **mother**: you may have to **move her
  between pens** (which needs her trust: a sow who won't be led is a problem of its own).
- **A badly neglected badger goes wild:** it breaks out or turns on the hold, and you calm it on the battlescape
  (the calming fight above).
- **The Badgermaster only advises:** she tells you what she sees (a badger that seems off, a pen that's mixed
  badly, a breed's usual favourite), but she never does the care or the calming for you.

## As built (step 1: rearing on the map, December 2026)

- **Rules** in `js/badger_engine.js` (`BadgerEngine`, pure, runs in Node; every number at the top), **the map side** in
  `js/explore_badgers.js` (`ExploreBadgers`, hooked into `js/explore_folk.js` like Elfhome's and Gilden's people,
  plus `tick` every frame from `update` in `js/explore.js`); state in the Explore save's `quests.badgers`
  (`S` the engine's, `met`, `charge`, `lc` the last clock seen).
- **Coats:** two genes, colour (`white` / `grey` / `gold`) and pattern (`soot` / `smoke` / `tinder`); a grey coat is
  named for its pattern (Silversoot, Bluesmoke, Greytinder), so nine coats. A cub takes its colour from one parent
  and its pattern from the other. Drawn by recolouring the pattern sprite at load (`paint`: the face mask and claws
  kept; greys go silver, blue or stay grey; whites cream; golds golden), with a face crop for the dialog box.
- **Favourites:** each breed's usual (`FAV_BY_COAT`: Whitesoot Earth, Whitesmoke Air, Whitetinder Ice, Silversoot
  Lightning, Bluesmoke Water, Greytinder Dark, Goldsoot Fire, Goldsmoke Air, Goldtinder Arcane), 75% of badgers
  (`NATURE`); the rest have their own. ✨ Cast a spell here (any element you know; not when too tired) shows every
  badger in that stall: its favourite settles it (+6 trust once a day, halves a cub's time owed), the opposite sets
  it off (−6), anything else it ignores; the card and the herd book (`records` by the lodge) keep what you've
  learnt (`seen`, `favKnown`).
- **The charge:** the Badgermaster (`am_badgermaster`, talk routed by `ExploreBadgers.talks`) puts four badgers in
  your charge in the cub stalls (sow, boar, sow, boar; coats from the save's seed). She only advises (`advice`,
  most pressing first: a sick cub, a stall whose badgers' favourites are opposite, a cub away from its mother, no
  worms, how to start, a breed's usual favourite), pays what reared badgers earned, and has a loft to sleep in.
- **Pairing:** lead a boar into a sow's stall (or her into his): a grown badger won't be led under `LEAD_TRUST` 45;
  they start at 33, and gain a point for every 45 s you stand near (6 a day) and 6 for their favourite. A boar
  and sow sharing a stall for `BREED_GAME_H` (20) hours of game time (sleep counts; `S.gm` sums the Explore clock)
  have a litter of 1–2 cubs. A sow leads her cubs with her.
- **Rearing, on the real clock** (`dayKey`: the device's local date; days passed are judged on the next `step`,
  `judgeDay`): a cub needs, each day, worms (🪣 from the worm beds, shed or bucket: a bucket feeds four), water
  (the pool or a trough), mucking out (the whole stall), its mother in its stall, and your time: `SIT_S` 120 s
  standing within 2.8 tiles of it, plus up to 120 s more a day it was short (`debt`, at most 420 s). The day's score
  (five parts) moves trust from −8 to +10; a poor day may make it sick (−4 a day, doesn't grow, a potion cures);
  three neglected days running and it goes wild: it breaks out into the paddock (`c.wild`), to be calmed before the
  day is out (step 2, below); still loose when the day is judged, the grooms net it (`netWild`: trust 0, −1 good name). After 7 days'
  growing it's grown: graded Steady (80+), Willing (50+) or Wary by trust, handed to the stable (`S.reared`), paying
  40 / 20 / 5 gold and +3 / +1 / −1 to Anvilmoot's good name (`S.standing`).
- **On the map:** badgers stand in the pens in front of their stalls (`SLOTS`: grown ones at the back, cubs in front),
  as people (`moveNpc` in `folkApi` keeps them in step), cubs growing from a third of a grown badger's height; two of
  the hold's working badgers stand in the paddock. Little explorers see them and get a snuffle. The satchel's
  journal lists the cubs and what's been reared.
- **Sim:** `node tools/badger_sim.js [runs]`: perfect care grows every cub Steady; good care mostly Steady;
  busy (70% of tasks, half the time) Willing; one missed day often sick, half still Steady; a weekend away Willing;
  careless care Wary and now and then wild; no care wild every three days.

## As built (step 2: calming a wild badger, December 2026)

- **On the battle screen, not a field battle** (field battles are still a trial): a wild cub stands loose in the
  paddock (`WILD_AT` in `js/explore_badgers.js`); talking to it offers 🌿 Calm it, which starts
  `startExploreBattle` with `calm: {fav, seen}` and the badger as a fighter (`badger_cub` / `king_badger` in
  `fighters.json`, `trait:'badger'`, its coat painted at runtime and passed as `sprite` / `face`, cubs sized by
  growth), on the Anvilmoot backdrop. Too tired to cast, and you can't try (fists won't calm a badger).
- **The rules** (`BADGER_CALM` in `js/game.js`, "CALMING A KING BADGER"): its HP bar is its **fury**, and the fight
  is won when it's gone (`st.calmed`: "settles down", no death pose, a ring of calm light). Any spell of its
  favourite element, whatever the category (a ward on yourself counts), soothes it 10 / 15 / 22 by ring; any other
  element 3 (it watches the magic); Meditate hums 2. Its favourite's **opposite** riles it: fury +8 and it goes for
  you for two rounds. A strike, Attack or Grapple at it never hurts it (`dealDmgToPlayer` ignores it), only riles it
  (+6). A round with nothing to soothe it works its fury up 2. Its AI (`badgerPick`) goes for you 90% of the time
  while riled, else 15% + up to 50% by fury, else circles growling (a Guard). Its blows are blows: a Guard turns
  them and Steelhide soaks them. What you cast in the fight teaches you its favourite (`calm.seen`, merged into the
  badger's `seen`, so the card shows it).
- **Results:** calmed, it goes back to its stall (`calmWild`: trust at least 30, half its debt forgiven, +2 good
  name, `S.calmed`); lost, you're mauled (a quarter HP, as any lost Explore fight) and it's still loose: try again
  before the day is judged.

## As built (step 3: Anvilmoot's good name and the Spine expedition, December 2026)

- **The good name is a standing** (`S.standing`, like Gilden's houses), in tiers (`NAME_TIERS` in
  `js/badger_engine.js`; `tierAt`, `tierName`, `nextTier`); each opens something and stays open while you hold it.
  Every Anvilmoot badger-folk's talk ends with where you stand and what the next tier opens (`nameLine`), and the
  satchel's journal shows it.
  - **Frowned on** (below 0): the grooms shake their heads (netting a wild cub costs a point).
  - **Known at the pens** (3): Kopar the groom mucks out your stalls every day (`judgeDay` and `careToday` count
    it done), one chore fewer.
  - **Welcome in the hold** (6): the Thane receives you, once with a gift (`thaneGift`, `GIFT`: 30 gold, 2 potions).
  - **Badger-friend** (10): Rubi the rider lends you a war badger (`hold_badger` in `fighters.json`: a Smoke, HP 46,
    atk 5, Brute, so its grapple goes through a guard; face `portraits/small/hold_badger.jpg` cropped from the
    Smoke sprite) that joins your allies and fights beside you (`lend`). One at a time; if it falls (or you send it
    home) she lends another after `LEND_WAIT` (2) real days (`lentCheck` / `lentFell`).
  - **Friend of the Hold** (15): the Thane asks you to ride with Rubi to the Greatspine for new blood (`spineAsk`).
- **The Spine expedition** (8+: `spineWhy`; a little explorer is told the Spine is no place for little ones; not
  when too tired to cast): told in a page, then a real fight (`spineFight`, `api.battle`): you, Rubi (archer numbers
  in her own art) and her badger Hearthguard against **the Spine Sow** (`spine_king`: the wild sprite, HP 230,
  atk 11, trait `spine`, `SPINE_KING` in `js/game.js`): a thick hide takes a third off every blow; she has a
  favourite element rolled per fight (fighters' `fav`) that she shrugs off (×0.5), its opposite gets under her
  hide (×1.5); she goes for a wizard 60% of the time; below half HP she rears up and bellows once and her blows
  land 3 harder. Tuned with an AI-played graduate (HP 48, the plain wheel; 15 fights per element): about 83% won,
  about 19 rounds, half your HP left; a roster wizard about 70% (she hits the wizard more than the allies).
  Backdrop: `backgrounds/spine.jpg` (placeholder `arena_spine`, Frostmarket stands in).
- **Won:** a **Spine-born cub** comes home to your charge (`spineWon`: random coat, a wild-born favourite, put in
  the emptiest stall, `spine:true`): it has no mother at Anvilmoot, so your time with it stands in for hers
  (`dayScore`, `careToday`); +5 good name and 80 gold held by the Badgermaster. Lost: Rubi drags you off the
  mountain, and you can ride again when rested. Ride again any time after (`S.spine` counts the cubs brought home).

## As built (the Hall of the Thane, December 2026)

The hold's insides, from the user's sheet 44 (throne, hearth, feast table, alcove beds, forge, ale tap, weapon rack, ore cabinet, tapestry, rug, floors and walls). One room only: the Thane's hall just inside the Great Gate. The halls below stay shut to outsiders.

- **When:** the gate opens the first time your good name reaches Welcome (6) while you're at Anvilmoot (`openGate` in `js/explore_badgers.js` sets `S.hall`; a toast says so; older saves already at Welcome open it on arrival). It stays open after: friends of the hold stay friends. The gate's lore changes to say it stands open a crack.
- **The door:** `findDoors` in `js/explore.js` pushes a door onto `amGreatGate` while `hallOpen`, label "Enter the Great Gate", room id `room:anvilmoot#hall`, fixed type `thaneHall`.
- **The room** (`hall()` in `js/explore_rooms.js`, 17 × 10): the carved back wall (`amWall`, `amWallNiche`, `amWallBanner`, a banner behind the throne) with the hall forge and ingots, the great hearth, the weapon rack, the Founders' Throne, the First Riders tapestry and the guest alcoves; four feast tables either side of a red runner (`amRug`) over knotwork panels; the ore cabinet, the ale tap and barrels, two lanterns by the dais. Floors are drawn over 2 × 2 tiles (`BIG_FLOORS` in `js/explore.js`: ground `h` granite flags, `j` / `k` the two halves of a knotwork panel), as one sheet tile at one map tile made the stones tiny. Footprints and lights in `js/explore_pieces.js`.
- **The Thane** moves in: outside he's `away` once the gate is open, inside he stands by the throne (`hall:true` on the room's NPC). His gift is given there, from the throne, and the Spine offer as before.
- **Uses:** the guest alcoves are a free bed to full (the hold's grooms feed your horse, so no stabling fee); the Thane's table mends 25% of your HP and the ale tap 10%, each once a real day and not when you're hale (`HALL`, `hallInspect`). Everything else is lore (`HALL_LORE`).
- Checked: the room can be walked from the door (1 cell unreached of 1,076), the Thane is there, the gift pays, the table and beds work, a save inside reloads inside, and the way out puts you before the gate.

## As built (the way there, December 2026)

- **Torvi's errand:** Torvi Anvilson in Hollowmere's market (★ Ask about work at Anvilmoot, `torviBadgers` in
  `js/explore_folk.js`, `quests.torvi.badgers`) says his cousin Ambare, the Badgermaster, needs hands now her
  herd-wizard has gone down to the valley. No Finals needed. It puts Copperhythe, Varg's Delve and Anvilmoot on
  the world map; Ambare greets "Torvi's wizard" the first time. Durin's letter (after Finals) now reveals only
  Copperhythe and Stonedeep.
- **The road:** Hollowmere → Copperhythe → Varg's Delve (the Copper Road) → Anvilmoot (the Moot Stair, region
  `fells` in `js/explore_road.js`). On the stair: the hold's badger riders on patrol (they know you're coming if
  you're on Torvi's errand), a wild King Badger digging up the path (hum to it if you're rearing Ambare's
  badgers; otherwise wait or edge past), rockfalls, and goblins after the cubs. A calming fight on the road was
  left out: the calm runs on the battle screen, which isn't wired to the world map.
- **Varg's Delve:** a wayside map (`tools/mapgen/wayside.js`, `pit`) with the Delvers' Hall, a Varg longhouse
  inn (Old Hrolf, Sigrun Two-Thumbs at winks, Bjarki Stonepaw at Bones; peasant stand-ins, prompts in
  `docs/art-prompts.md` 1i).

## Still to decide

- Nothing open from the user's picture yet; numbers (trust per minute, how much a missed day costs, how wild
  "badly neglected" is) wait for building.

## Art

**Arrived (December 2026), from the user; nothing uses it yet:**
- **The badgers and the mole:** `sprites/badgers/source/<id>.png` (soot, smoke, tinder, cub, wild, mole, on flat
  green) cut by `python3 tools/cut_badgers.py` (`--preview out.png`) into `sprites/badgers/<id>.png`, facing right,
  feet on the bottom edge. All six were drawn on one 1536 x 1024 canvas, so they're kept at one common scale
  (`SCALE` 0.75) rather than one height: `sprites/badgers/badgers.json` gives each one's `w`, `h` and `rel` (height
  against a grown Soot: Smoke 0.92, Tinder 0.98, cub 0.73, wild 1.08, mole with rider 1.12). The cub came out
  nearer three quarters of a grown badger's height than the brief's third; draw it smaller in the game if a
  third is wanted. The three patterns are greys with the natural black-and-white face, so the coat recolour
  (stripe, belly, back, hair) works on greys and keeps the face mask. The mole has its deep-dwarf rider drawn on.
- **Anvilmoot's people:** the Badgermaster (goad and a bucket of giant worms), a groom (pitchfork), a badger
  rider (crossbow, badger-crest helm) and the Thane (anvil crown, hammer of office) in
  `sprites/folk/source/am_<badgermaster|groom|rider|thane>.png`, cut by
  `python3 tools/cut_townsfolk.py` into `sprites/folk/am_*.png` with faces `portraits/small/am_*.jpg`.
- **Anvilmoot** (sheets 42–47 and the backdrop, `backgrounds/anvilmoot.jpg`): cut by `python3 tools/cut_ruins_tileset.py
  --sheet <n>` into `sprites/ruins/ruins42..47` and listed in Explore's `ATLAS_NAMES`; `tools/mapgen/anvilmoot.js` places them (all but sheet 44's insides,
  the stable back and end, the stair, landing, rail pieces and the diagonal track). Pieces are `am*`: the hold's face (`amGreatGate`, `amCliff`,
  `amCliffWindows`, `amCliffCorner`, `amStair`, `amLanding`, `amTerrace`, `amHouse1..3`, `amMootHall`, `amSmithy`,
  rails and carts, well, stall, barrels, ingots, ore crates, banner pole, the founders' stone, lantern post,
  boulders, pines), the pens (`amStable` / `amStableEnd` / `amStableBack`, `amStallShut` / `amStallOpen`,
  `amPaddock*` rails and gates, pen floors `amPen*`, troughs, hay rack, muck heap, barrow, bales, worm beds and
  shed, `amWormBucket`, `amSaddleRack` (the saddle frame), `amHarness`, `amBadgerPool`, `amLodge`, `amRecords`,
  `amPotions`), inside the hold (`amThrone`, `amFeastTable`, `amHearth`, `amAlcoveBeds`, `amForge`, `amAleTap`,
  `amWeaponRack`, `amOreCabinet`, `amTapestry`, `amRug`, walls `amWall` / `amWallNiche` / `amWallBanner`, floors
  `amFloor` / `amFloorKnot`), ground edge sets onto grass (`tr_granite_*`, `tr_snowrock_*`, `tr_mpath_*`: need
  `EDGE_SET` entries and ground letters when the map is built), track (`amTrackV` / `H`, three diagonals, three
  curves) and the yard (`amTurntable`, `amSwitch`, `amCartShed`, `amBuffer`, `amBufferAngle`). Drawn at about the
  first sheets' scale (a dwarf house about a cottage); `KIND_SCALE` set against a wizard on the map (buildings 0.85),
  and check the room pieces (sheet 44) against the room sheets' `FS`. The cutter keeps the dark insides of the open
  stall and the sheds (`NO_HOLES`) and fades the feast table's candle halos (`SOFT_GLOW`).
- **Nothing more wanted** for Anvilmoot; the delivered prompts are in `docs/art-prompts-archive.md`.
