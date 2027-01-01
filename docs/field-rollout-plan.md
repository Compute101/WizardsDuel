# Rolling out the battlescape (field battles everywhere but 1v1 duels)

The user's aim: the Front Lines' battlescape (`js/field_battle.js`: fights on the map, move then pick, reach and
line of sight, team AI, orders) becomes how fights in the game are played. **The user's rule:**

- **Battlescape:** every fight with more than one opponent, and every fight that breaks out on the map (Echoes,
  warbands, crews, ambushes), however many foes.
- **Duel screen:** 1v1 duels (the Duel menu's Arcade, 2 Player, Training, Practice and the Tutorial) and
  **certain story fights**, chosen one by one (the list below). Spars and boxing matches are a form of duel, so they're all
  on the duel screen.
- **No switching:** each fight's screen is fixed by the fight itself. There is no option, no toggle, nothing the
  player can change.

## Which story fights stay on the duel screen

A story fight on the duel screen carries `screen:'duel'` where it's called; anything without it goes to the
battlescape. The list (agreed: spars and boxing matches are duels):

| Fight | Where in the code |
|---|---|
| Bulldog Hobbes (Matriculation, fists) | `js/explore_folk.js`, Weizan's spar |
| The Master of the Schools (holding back) | `js/explore_folk.js` |
| The Bottled Echo (the Laboratory's test) | `js/explore_folk.js`, Fizzwick |
| The viva (the Master after Finals) | `js/explore_year.js`, `runExam` |
| Spars with Wil / Nell | `js/explore_year.js`, the partner's spar |
| The Boxing Club's bouts | `js/explore_year.js`, `box` |
| The finale beneath the Orrery (Ashgrove, with Clemency's Echo or the partner) | `js/explore_year.js`, `screen:'duel'` |

Every spar goes through `spar()`, which is always the duel screen. The finale has two foes but is a set piece
(the user's call). On the battlescape: the Bulldogs at night (Pike and Crane), the Town v Gown brawl, Gilden's
bravos and charter ambushes.

This is a plan, not built yet. Tick phases off and move what's done into an "As built" section, as the other
design docs do.

---

## Where fights start today

| Fight | Starts in | Today | Goes to |
|---|---|---|---|
| Echoes you walk into | `fight(a)` in `js/explore/fights/fights.js` | battle screen (field only in Test → Battle in the Streets, `fieldMode`) | **map**, phase 1 |
| Warband crews (toll "Fight", hostile attacks) | `meetBand` / `bandFight` → `fight` | battle screen (field excludes `a.e.band`) | **map**, phase 1 |
| Kid mode's "evil boxers" | `fight` | battle screen, `easy` | **map**, phase 1 (Quick cast always on) |
| Story fights with more than one foe: the Bulldogs, Town v Gown, the finale, Gilden's bravos | `battle()` (`api.battle`) | battle screen | **map**, phase 2 |
| Echoes and rival crews in rooms, the Undercroft, Beneath the Orrery | `fight` / `battle` indoors | battle screen | **map**, phase 3 |
| Spars: Hobbes, the Master, the viva, the partner, the Boxing Club, the Lab's bottled Echo | `spar()` | battle screen | **stays** (`screen:'duel'`) |
| Gilden charter ambushes on the road | `api.battle({arena:'road'})`, no map under it | battle screen | a road map, phase 4 |
| The Moriquende: leading a fight | `leadFight` in `js/forest.js` | battle screen | a forest clearing, phase 4 |
| The Stoneheart Delve: leading a fight | `leadFight` in `js/mine.js` | battle screen | a cavern, phase 4 (the Delve's own grid later) |
| Running the Narrows: a boarding | `js/sailing.js` | battle screen | a ship's deck, phase 4 (needs art) |
| The Front Lines | `frontFight` | **already the map** | unchanged |
| Duel menu: 🗡 Survival | `startEncounter` in `js/duel/modes/survival.js` | battle screen | **map**, phase 5 |
| Duel menu: 3–4 Wizards (free-for-all, 2 v 2) | multi setup in `js/duel` | battle screen | **map**, phase 5 |
| Duel menu: Arcade, 2 Player, Training, Practice, Tutorial | `js/duel` | battle screen | **stays** |

---

## Gaps between the two paths

`startExploreBattle` (`js/duel/modes/explore_battle.js`) can do things `FieldBattle.start` can't yet. Each must be closed before the
fights that use it move over:

- **Seats:** `FB.start` builds fighters with `fighterCfg` directly, so it loses what `exploreSeats` adds: a
  fighter in someone else's clothes (`sprite` / `face`, the townie's brawlers), the fat Bulldogs, `spriteHeight`,
  `hpMul`, `hp`. Pull the per-seat builder out of `exploreSeats` (`seatCfgOf(u)`) and use it in both.
- **Wizard allies' `known`:** `fight` passes `Year.allyKnown` for a wizard ally (Wil / Nell); `fieldFight` doesn't.
- **`fists`:** the field hero only goes without magic when tired (`fieldHero`). Add `fists` for the Boxing Club
  and the Town v Gown brawl.
- **`easy` (kid mode):** the field's Quick cast reuses `kidCast`, but not `EASY_FOE_HP` or the easy AI. Carry both.
- **`bind`** (the Delve: Durin binds Echoes at half HP, `exploreBind`).
- **`text`** (win / lose titles and lines) and `onWin` / `onLose`: the field's end panel (`renderPanel(won)`)
  needs to show them.
- **Wounds rule:** after a won battle-screen fight you keep the **lowest** HP you fell to (`exploreFight.low`);
  a field fight keeps the HP you **end** on. Decided: healing in a fight is **temporary** on both screens (see
  Temporary healing below).
- **Survival waves** (`waveCleared`, the breather, `nextWave`) and profile recording (`recordMulti`).
- **More than one human** (2 v 2 and 3–4 Wizards hot-seat): the field plans for one hero only.

`fallback` (a field battle that fails to start goes to the battle screen) is crash recovery only, never something
the player chooses; it logs an error so the fault gets fixed.

---

## Temporary healing (decided)

The user's rule: healing in a fight that carries wounds is temporary. It keeps you standing for the fight, then
it's gone.

- Every seat whose wounds carry (the hero, allies, wizard companions, the Front Lines' conscripts) tracks its
  **low**: the lowest HP it has fallen to this fight (`exploreFight.low` does it for the hero today, in
  `battleLoop`; move it into the engine per seat, `st.lowHp`, updated wherever HP drops).
- HP above the low is **temporary HP**. The HP bar draws the part between the low and the current HP in a
  different shade (a pale gold or green over the red, with a fine hatch so it reads without colour too), on the
  duel screen's HUD and the battlescape's bars (`drawBars` in `js/field_battle.js`). Its tooltip / ⓘ says it fades
  after the fight.
- When the fight ends, everyone who carries wounds goes back to their low (fading the shaded part off the bar on
  the end panel, so the player sees it go). A loss keeps today's rule (a quarter of max HP at the gate).
- Damage takes temporary HP first, so the low only falls once the shaded part is gone.
- Where wounds don't carry (Duel menu modes, Survival's waves, spars), nothing is shaded: healing is real there.
- Balance: this is the battle screen's rule already, so Echo and crew numbers stay as tuned; heal-heavy allies
  (Sylvara's Regen) are worth less between fights, which is the point.

## Phase 0: groundwork

1. **One way into a fight.** In `js/explore.js`, an `engage(o)` that every caller uses (`fight`, `battle`, `spar`,
   `frontFight`, `fieldFight`): it builds the units, places them, starts the field battle and settles the result
   (wounds, allies, time, `grace`, music, save), and falls back to `startExploreBattle`. Today that logic is
   copied across `fight` / `afterFight`, `battle`, `spar`, `fieldEnd` and `frontFight`.
2. **Placing foes** (`placeFoes`): who stands where when a fight isn't between things already on the map
   (a story foe, a spar partner): at a named NPC's spot, else on a ring 3–5 tiles from you on walkable tiles with
   a clear line, never across a wall, never in water.
3. **Bystanders:** strollers scatter to the nearest door when a fight starts in town; townsfolk standing about
   keep their tiles (`walkable` must treat them as taken) and step back in when it's over.
4. **The gaps above:** `seatCfgOf`, `known`, `fists`, `easy`, `text`, the wounds rule.
5. **The screen is the fight's, not the player's:** `engage` reads `screen:'duel'` and sends those fights to
   `startExploreBattle`; everything else goes to the battlescape. The session-only `fieldMode` goes (Test → Battle
   in the Streets stays as the set piece). **No option** (the user's rule): nothing in Options, nothing the player
   can switch.

## Phase 1: Echoes and warbands outdoors

- Echoes fight where they stand, as in the trial. **Who joins** (`FIELD_JOIN` 6 tiles): every Echo group, and
  hostile crews as a side of their own (three-way fights already work); toll crews keep out unless it's their toll
  you refused.
- A warband fight: its members walk the map already, so they start where they are; a hired wizard leads them.
- Kid mode: Quick cast always on, the evil boxers half strength, no ⓘ text.
- **Balance:** Echo strengths and the crews' `clashOdds` were tuned on the battle screen. Run both ways with
  `FieldBattle._auto()` at `_speed(10)` (a new `tools/qa/field_sim.js`) and nudge Echo numbers if the map makes
  them much easier or harder (archers and reach change things).

## Phase 2: story fights in town

- `battle()` goes through `engage`: the Year's incidents (the loose Echo, the brawl), the plot beats with more
  than one foe, Gilden's bravos. Each needs a spot: the incident's Echo is already on the map; the Bulldogs come from where they stand;
  bravos step out of the nearest alley (`placeFoes`).
- Wrenford is `safe`: nothing else joins.
- The finale's choice (talking Wil / Nell down) stays before the fight; they then stand beside you.

## Phase 3: rooms

- Rooms are 6–15 tiles across with partitions, so check: `MOVE` 3 and `SPELL_R` 7 in a small room (everyone in
  reach of everyone: fine, it's a brawl), line of sight through doorways, furniture that blocks a line (big
  pieces only, not crockery), the camera fitting the room, and the dim lighting under the effects.
- Rival crews and Echoes in rooms, the Undercroft's smugglers, Beneath the Orrery.
- `roomLocked` still bars the door while foes are left.
- QA: `tools/qa/sweep.js`'s rooms plus a field fight in a sample of each room type (`tools/qa/field.js`).

## Phase 4: fights with no map under them

Decided: these get battlescape maps. They need the maps, and Explore needs a **battle-only session**: `Explore.open({battle:{map, units,
…}})` loads a map, runs one field battle on it with no save written, and hands the result back. One renderer for
everything, instead of a second host for `FieldBattle`.

- **Gilden's charter ambush:** a stretch of road. Build an Ore Road map (or two: open road, a wooded bend) with
  the existing road pieces.
- **The Moriquende:** a forest clearing or two from Elfhome's sheets (27, 28): trees block lines, the band comes
  in from the hex's side it arrived from. Walls (`wall` hexes) give a palisade map.
- **The Delve:** a cavern map first (rock blocks lines). Later, and better, the fight on the Delve's own layer:
  that needs `FieldBattle` to take a second host (`js/mine.js`), so it's last.
- **The Narrows:** a ship's deck. Needs art (a deck from above, two decks for a boarding); add it to
  `docs/art-prompts.md` and `js/placeholders.js`. Build the map with stand-in deck tiles meanwhile, so the
  boarding is on the battlescape from the start.

## Phase 5: the Duel menu's team modes (dropped)

Dropped (the user, December 2026): Survival and 3–4 Wizards are Duel-menu side modes, not part of the main game, so
they stay on the battle screen. The notes below are kept in case that changes.


- **Arena maps:** a few small battlescape maps for the paintings (`library`, `ruins`, the Hollowmere plaza,
  the duelling court), picked as `arena` is now (the opponent's ground).
- **Survival:** you alone against the wave; the next wave walks in from the map's edge; the breather floats over
  you as now. Re-run `tools/encounter_sim.js` as a field sim: the ladder's numbers (6.4 waves on average, 9%
  clear all ten) were tuned on the battle screen.
- **3–4 Wizards:** every human seat plans in turn with a hand-off card (as 2 Player does), the AI seats with the
  team AI; free-for-all is one team per seat. Profiles record as before (`recordMulti`).
- Rivals' taunts, AI styles and `ffaPickTarget` carry over (`teamTarget` should read them).

## Phase 6: tidy up

- The battle screen is then only for 1v1 duels, the `screen:'duel'` story fights, the Duel menu's side modes
  (Survival, 3–4 Wizards) and crash recovery.
- CLAUDE.md: Field battles stops being "a trial"; each moved mode's notes say it's fought on the map.

---

## Every phase

- `node tools/qa/field.js` and `tools/qa/battle.js` (its 17 scenarios run as field battles too), errors and
  stalls, phone and desktop; the robustness rules (watchdog, `guard`, `close()` step by step) apply to every new
  caller.
- Balance where numbers were tuned on the battle screen (Echoes, crews, Survival, the boxers).
- Phones: the panel stays small (34%), no tutorial text outside ⓘ, line icons not emoji.
- Bump `?v=` on every file touched.

---

## Decisions (the user, December 2026)

1. Spars and boxing matches are duels: duel screen.
2. Survival and 3–4 Wizards: battlescape at first; then dropped, as they're Duel-menu side modes, not the main
   game. They stay on the battle screen.
3. Healing in a fight is temporary, shaded a different colour on the HP bar, and gone when the fight ends.
4. Fights with no map under them get battlescape maps.
5. No option: each fight's screen is fixed.
6. The finale beneath the Orrery (Ashgrove) is a duel-screen set piece.

---

## As built

**Phase 0, first part (December 2026):**
- **One seat builder:** `exploreFighterCfg` / `exploreWizardCfg` / `fistsCfg` in `js/duel/modes/explore_battle.js` (pulled out of
  `exploreSeats`); `FieldBattle.start` builds every seat with them, so borrowed clothes, fat Bulldogs, `hpMul`,
  `spriteHeight` and a wizard's `known` look and count the same on both screens.
- **Field battle options** (`FieldBattle.start(o)`): `o.fists` / a unit's `fists` (Actions only), `o.easy` (a
  little explorer: foes at `EASY_FOE_HP`, the easy AI for that fight, Quick cast locked on), `o.text`
  (`winTitle` / `win` / `loseTitle` / `lose` on the end panel), `o.spar` (nothing carries). Wizard allies get
  their `known` (`Year.allyKnown`) in `fieldFight`.
- **Temporary healing** (both screens): a seat `carry`s its wounds when it's the hero or an ally whose HP the
  caller keeps (`exploreSeats`' `carry`, a field unit that's the hero, has `carry`, or a tag `ally:` / `sq:`);
  not in a spar or a little explorer's fight. `trackLows` keeps each carrying seat's `lowHp` (every frame:
  `battleLoop`, the field scene's `update`); `tempHp(w)` is the HP above it, drawn hatched pale gold (`.mh-temp`
  in the battle screen's HUD, `drawBars` on the battlescape, the number as `30+8`); at the end `settleLows` puts
  everyone back to their low (on the battle screen 0.7 s after the last blow, before the result; on the
  battlescape the same, with a "The healing fades" float), and the result says "The healing of the fight fades
  with it." `exploreFight.low`, `allyHp`, `info.hpEnd` and the field's `res` all report the lows.
- **`screen:'duel'`** on `battle()` (the finale passes it); `spar()` passes `spar:true` to the battle screen.

**Phase 1 (December 2026): Echoes, crews and boxers outdoors.**
- **No switch:** the session-only `fieldMode` is gone. `fight(a)` sends every fight that breaks out outdoors on
  an Explore map to `fieldFight`: an Echo you touch, a crew (a toll crew's Fight, walking off from a toll, a
  hostile crew's charge), a story's loose Echo (the Year's incidents and beat 1: a single Echo, but it's on the
  map, so it's fought there) and a little explorer's evil boxers. Rooms still go to the battle screen
  (`afterFight`) until phase 3; a field fight that can't start falls back to it (`a.onScreen`).
- **Who joins** (`fieldJoins`, `FIELD_JOIN` 6 tiles from what you touched): Echo groups as one side; hostile
  crews (not clashing, not leaving you be after a toll) each as a side of their own; a toll crew only when
  it's yours; a story's Echo only on its own; boxers only with boxers. The side you touched is team B.
- **Where they start:** Echo groups where they stood, a crew where it walked (leader in front, the rest on his
  `trail`), both pushed 3 tiles off you. `inFight` stops Explore drawing them as walkers meanwhile.
- **Bystanders:** `clearStreet` sends every stroller running to the nearest door (they keep walking during the
  fight; none come out until it's over); townsfolk standing about keep their tiles (`fieldApi.blocked`).
- **Settling** (`fieldEnd`): wounds (a little explorer keeps none), allies, cleared groups and spill, boxers'
  coins, a story Echo's `onWin`, a wiped-out crew broken and robbed (`afterBandFight(…, true)`), and on a loss
  the first crew still standing robs you; `Year.afterFight` hears of it.
- **Tests:** `tools/qa/field.js` adds a crew on the Corvanthe Road and a little explorer's boxers in Hollowmere
  (strollers indoors, Quick cast on); hooks `Explore._touchCrew()`, `_strollers()`, `_wizTile()`.
  `tools/qa/field_sim.js` plays the same fights on both screens.
- **Balance** (a random graduate alone at full HP, the Normal AI playing it; battle screen 80–200 fights, map
  6–20): one weak Echo 100% / 100%; a level-1 pair 50% / 45% (20 on the map); a strong level-2 Echo 3% / 0%;
  a level-2 trio and a crew led by a hired Zakkit 0% / 0%; soldier, archer and halberdier at level 1 92% / 80%
  (20 on the map, 17 rounds against 11: the crew's reach). Within the noise, so no numbers changed. What did
  change is who joins: at `FIELD_JOIN` 8 a Cindergate fight averaged 3.4 Echoes (up to 7; the Crucible 4.1, up
  to 8), against the 2 the battle screen faced, and a graduate at the gate lost to five in three rounds; the
  groups stand 6–8 tiles apart, so 6 lets only groups that have wandered together join.

**Phase 2 (December 2026): story fights in town.**
- **One way in:** `battle()` (`api.battle`) decides the screen: the map (`storyField`) unless the fight is a set
  piece (`screen:'duel'`, Ashgrove's finale), indoors (rooms, phase 3) or has no map under it (`arena`: Gilden's
  charter ambushes on the road, phase 4); those go to `screenBattle`, the old path. A field fight that can't
  start falls back to it too. Spars are still `spar()`, always the battle screen. (The plan's `engage` is this.)
- **On the map now:** the Bulldogs at night (Pike and Crane, fists), the Town v Gown brawl (fists) and Gilden's
  bravos. Callers can pass `title` (the banner) and `from` (a role).
- **Where foes step out** (`placeFoes`): from `from`, the role of someone standing within 12 tiles (the brawl's
  townie, who is then `inFight`: `present()` hides him and he doesn't block, the battle draws the two townies),
  else `FieldBattle.spotNear(cx, cy, 3, 5)`: a random tile 3–5 tiles off (Chebyshev) that a walk from you reaches
  (no wall or water between, no cutting corners) and that you can see (`los`); 2–8 if none.
- **Who's there:** you; your companions unless it's fists only (they keep out of a brawl, Statute the Fourth);
  the story's allies beside you. Nothing else joins (Wrenford is safe; Gilden's crews don't roam).
- **Settling** (`storyEnd`, sharing `fieldBack` / `settleAllies` / `allyUnits` with `fieldEnd`): wounds as on
  the battle screen (a loss leaves you at a quarter where you stand), companions' wounds, then the story's
  `onWin` / `onLose`.
- **Tests:** `tools/qa/field.js` plays the brawl in Wrenford (stepping out from the townie, who's hidden
  meanwhile) and Gilden's bravos (they start 4 tiles off), and checks a `screen:'duel'` set piece still goes
  to the battle screen. The duel engine is the same on both screens, so the balance of a two-foe fight is as
  phase 1 found it.

**Phase 3 (December 2026): rooms.**
- **Every room fight is on the room's own floor:** `fight` sends Echoes and rival crews in rooms to the
  battlescape too (`fieldFight`), and `battle()` no longer sends indoor story fights to the battle screen (the
  Undercroft's smugglers; Beneath the Orrery's finale stays a set piece through `screen:'duel'`).
- **A room is one fight:** everyone in it joins (`fieldJoins`), whatever the distance; a story's loose Echo
  still fights alone.
- **A rival crew broken** marks the room `done` and pays its `gold` (`fieldEnd`); its banner reads "A rival
  crew!" and the end "The Crew Breaks". A loss throws you out of the room (`takeExit({to:'out'})`), as before.
- **Small things don't block a shot:** a room's letters, books, crockery, coins and the like (`ITEM_SCALE`) mark
  their boxes `low`, which `solid()` (line of sight) skips; walking still goes round them. Furniture and
  partitions block a line as walls do, so doorways matter.
- **`roomLocked`** still bars the way out while foes stand and opens it once they're beaten.
- **Seen:** a ruined Cindergate chapel fits the screen with the panel below; in a small room everyone is in reach
  of everyone, as planned (a brawl). About a fifth of the crew's picks in the QA run were lost to reach or a
  blocked shot (pews and partitions), which is what furniture is for.
- **Tests:** `tools/qa/field.js` enters a Cindergate room with Echoes and one with a rival crew, checks the door is
  barred, fights on the map (`Explore._touchAny()`), and checks the door opens after. Last run: PASS, no errors.


**Phase 4 (December 2026): fights with no map under them.**
- **Battle maps** (`tools/mapgen/battle.js`, built into `maps/bt_*.json`): 32 × 22 tiles, spawns `a` (your side)
  and `b` (the foes), nobody lives there (`noStroll`, no exits). `bt_road` (the Ore Road in open country) and
  `bt_woodroad` (a wooded bend, more cover) for Gilden's charter ambushes, one at random; `bt_glade` (a clearing
  in the Moriquende: ferns, stumps, logs and a standing stone for cover) and `bt_palisade` (Elfhome's fence across
  the map with two gaps, your side behind it, for a fight on the Elfhome hex); `bt_cavern` (raw rock with
  pillars standing in the open, ore carts, crystal seams that glow) for the Delve; `bt_deck` (two ships' decks
  grappled on open water, masts for cover) for the Narrows. A map's new `dark` field (0–1, `toJSON`) is the least
  darkness it ever has; the cavern's is 0.7, so it's dim even at noon, lit by its crystals.
- **Explore's away fight** (`fightAway(spec)` in `js/explore/fights/away_fights.js`, public as `Explore.fightAway`; not the
  separate `Explore.open({battle})` first planned: one function serves every caller): `spec` is
  `startExploreBattle`'s, so the callers barely change, plus `map` (an id or a list), `title`, `companions` and
  `guest`. It remembers where you are, enters the battle map, places you, the caller's allies (tag `with:i`,
  carrying wounds) and, for Explore's own story fights, your companions round `a`, the foes round `b`
  (`freeTile`), runs the field battle and turns its result into `onEnd(won, low, allyHp, info)` (`FB.leave` now
  adds `info`: foeLeft, foeHp, hpEnd, maxHp, rounds, bound, runesUsed). Then you're back on the map you left, at
  the same spot, with Explore shown or hidden as it was (`awayBack`). While away, `save()` keeps the real place,
  `enterMap` doesn't count the battle map as visited or run the story hooks, and Explore's Back, wizard
  switcher, satchel, world map and clock buttons are hidden (`ex-away`). It returns false if the fight can't
  start, and the caller falls back to the battle screen.
- **Guest fights:** with no Explore game behind them (the Test menu's Delve and Narrows, and the forest's
  setup-screen wizard), `guest` loads Explore's data if need be, plays the roster wizard and saves nothing; after,
  Explore forgets the map, so its next open loads its own game from the save.
- **Callers:** Explore's `battle()` sends a story fight with an `arena` it has a battle map for to `awayStory`
  (Gilden's three charter ambushes: `arena:'road'`); the Moriquende's `leadFight` (glade, or the palisade at
  home), the Delve's `leadFight` (the cavern) and the Narrows' boarding (the deck) go through
  `Explore.fightAway`. Each still names its `arena` backdrop for the fallback.
- **Durin binds on the map:** `FB.start` takes `bind` into `exploreFight` as `startExploreBattle` does, so
  `exploreBind` binds Echoes worn below half from the field battle too.
- **The decks are the user's art** (sheet 50, `ruins50`, December 2026; Hollowmere's plank docks stood in before):
  the Kittiwake and a Varg raider laid whole on the water, broadside, two gangways and the Varg's grapples between
  them. About 80 tiles to stand on, four rows a ship, all joined; the masts, the wheel and the loose cargo stop a shot. The raider's near oars are erased (pulled in).
- **Not done:** the Delve's fight on its own layer (a second host for `FieldBattle`), and the forest band coming
  in from the side it arrived from.
- **Tests:** `node tools/qa/away.js` plays a guest boarding before any game is loaded (nothing saved, Explore
  hidden after), a charter-style ambush from Wrenford (onWin called, back in Wrenford at the same spot) and a
  Delve-style fight from behind another screen with Durin as an ally (he bound an Echo for one rune; Explore
  stays hidden, back on the map you left). Last run: PASS, no errors.

**After merging main (December 2026): the roads between towns.** Main added fights on the road (`js/explore_road.js`:
highwaymen, Varg, goblins, a stray Echo, a stone-wight), started from the world map with an arena by the road's
region. They go to battle maps like Gilden's ambushes (`BATTLE_MAPS`: `road` → `bt_road` / `bt_woodroad`, `forest`
→ `bt_woodroad` / `bt_glade`, `quarry` → a new `bt_pass`, a mountain road among boulders and rock spires). The world
map is hidden for the fight and open again after, so the journey carries on. The field-battle end now pays in
main's pennies (`purse`, `Money.say`). `tools/qa/away.js` plays a mountain-road fight from the world map too.
