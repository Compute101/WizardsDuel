# Rolling out the battlescape (field battles everywhere but 1v1 duels)

The user's aim: the Front Lines' battlescape (`js/field_battle.js`: fights on the map, move then pick, reach and
line of sight, team AI, orders) becomes how every fight in the game is played. The old battle screen stays only
for **1v1 duels** (the Duel menu's Arcade, 2 Player, Training, Practice and the Tutorial).

This is a plan, not built yet. Tick phases off and move what's done into an "As built" section, as the other
design docs do.

---

## Where fights start today

| Fight | Starts in | Today | Goes to |
|---|---|---|---|
| Echoes you walk into | `fight(a)` in `js/explore.js` | battle screen (field only in Test → Battle in the Streets, `fieldMode`) | **map**, phase 1 |
| Warband crews (toll "Fight", hostile attacks) | `meetBand` / `bandFight` → `fight` | battle screen (field excludes `a.e.band`) | **map**, phase 1 |
| Kid mode's "evil boxers" | `fight` | battle screen, `easy` | **map**, phase 1 (Quick cast always on) |
| Story fights: the Year's plot beats and incidents, Gilden's bravos | `battle()` (`api.battle`) | battle screen | **map**, phase 2 |
| Echoes and rival crews in rooms, the Undercroft, Beneath the Orrery | `fight` / `battle` indoors | battle screen | **map**, phase 3 |
| Spars: Hobbes, the Master, the viva, the partner, the Boxing Club, the Lab's bottled Echo | `spar()` | battle screen | **map**, phase 4 (see question 1) |
| Gilden charter ambushes on the road | `api.battle({arena:'road'})`, no map under it | battle screen | a road map, phase 5 |
| The Moriquende: leading a fight | `leadFight` in `js/forest.js` | battle screen | a forest clearing, phase 5 |
| The Stoneheart Delve: leading a fight | `leadFight` in `js/mine.js` | battle screen | a cavern, phase 5 (the Delve's own grid later) |
| Running the Narrows: a boarding | `js/sailing.js` | battle screen | a ship's deck, phase 5 (needs art) |
| The Front Lines | `frontFight` | **already the map** | unchanged |
| Duel menu: 🗡 Survival | `startEncounter` in `js/game.js` | battle screen | **map**, phase 6 |
| Duel menu: 3–4 Wizards (free-for-all, 2 v 2) | multi setup in `js/game.js` | battle screen | **map**, phase 6 |
| Duel menu: Arcade, 2 Player, Training, Practice, Tutorial | `js/game.js` | battle screen | **stays** |

---

## Gaps between the two paths

`startExploreBattle` (`js/game.js`) can do things `FieldBattle.start` can't yet. Each must be closed before the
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
  a field fight keeps the HP you **end** on. One rule for both (question 3).
- **Spars** put your HP back afterwards and cost nothing on a loss: a `spar` flag on the field battle's result.
- **Survival waves** (`waveCleared`, the breather, `nextWave`) and profile recording (`recordMulti`).
- **More than one human** (2 v 2 and 3–4 Wizards hot-seat): the field plans for one hero only.

Keep `fallback` everywhere: if a field battle can't start, the fight goes to the battle screen as now.

---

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
4. **The gaps above:** `seatCfgOf`, `known`, `fists`, `easy`, `text`, the wounds rule, `spar`.
5. **Options → Battles: On the map / Battle screen** (`GAME_OPTIONS.fieldBattles`), default **On the map** once
   phase 1 passes QA. It replaces the session-only `fieldMode`; Test → Battle in the Streets stays as the set piece.

## Phase 1: Echoes and warbands outdoors

- Echoes fight where they stand, as in the trial. **Who joins** (`FIELD_JOIN` 8 tiles): every Echo group, and
  hostile crews as a side of their own (three-way fights already work); toll crews keep out unless it's their toll
  you refused.
- A warband fight: its members walk the map already, so they start where they are; a hired wizard leads them.
- Kid mode: Quick cast always on, the evil boxers half strength, no ⓘ text.
- **Balance:** Echo strengths and the crews' `clashOdds` were tuned on the battle screen. Run both ways with
  `FieldBattle._auto()` at `_speed(10)` (a new `tools/qa/field_sim.js`) and nudge Echo numbers if the map makes
  them much easier or harder (archers and reach change things).

## Phase 2: story fights in town

- `battle()` goes through `engage`: the Year's incidents (the loose Echo, the brawl), plot beats 1–6, Gilden's
  bravos. Each needs a spot: the incident's Echo is already on the map; the Bulldogs come from where they stand;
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

## Phase 4: spars and the Boxing Club

- Spars become field fights with the `spar` result (HP back, nothing lost). The Schools' duelling court and the
  Boxing Club's ring are places on Wrenford's map, so the fight is there.
- The boxers' `pattern` AI has to keep working (`patternPick`); a ring is small, so moving barely matters.

## Phase 5: fights with no map under them

These need a battlescape map, and Explore needs a **battle-only session**: `Explore.open({battle:{map, units,
…}})` loads a map, runs one field battle on it with no save written, and hands the result back. One renderer for
everything, instead of a second host for `FieldBattle`.

- **Gilden's charter ambush:** a stretch of road. Build an Ore Road map (or two: open road, a wooded bend) with
  the existing road pieces.
- **The Moriquende:** a forest clearing or two from Elfhome's sheets (27, 28): trees block lines, the band comes
  in from the hex's side it arrived from. Walls (`wall` hexes) give a palisade map.
- **The Delve:** a cavern map first (rock blocks lines). Later, and better, the fight on the Delve's own layer:
  that needs `FieldBattle` to take a second host (`js/mine.js`), so it's last.
- **The Narrows:** a ship's deck. Needs art (a deck from above, two decks for a boarding); add it to
  `docs/art-prompts.md` and `js/placeholders.js`, and keep the battle screen until it arrives.

## Phase 6: the Duel menu's team modes

- **Arena maps:** a few small battlescape maps for the paintings (`library`, `ruins`, the Hollowmere plaza,
  the duelling court), picked as `arena` is now (the opponent's ground).
- **Survival:** you alone against the wave; the next wave walks in from the map's edge; the breather floats over
  you as now. Re-run `tools/encounter_sim.js` as a field sim: the ladder's numbers (6.4 waves on average, 9%
  clear all ten) were tuned on the battle screen.
- **3–4 Wizards:** every human seat plans in turn with a hand-off card (as 2 Player does), the AI seats with the
  team AI; free-for-all is one team per seat. Profiles record as before (`recordMulti`).
- Rivals' taunts, AI styles and `ffaPickTarget` carry over (`teamTarget` should read them).

## Phase 7: tidy up

- The battle screen is then only for 1v1 duels and as the fallback. `startExploreBattle` stays as that fallback.
- Retire `fieldMode`'s Test-only gating; keep Test → Battle in the Streets as a demo.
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

## Questions for the user

1. **Spars and the Boxing Club** are 1v1 but in the world. On the map (recommended: they happen in places you can
   walk to) or the battle screen with the Duel menu's 1v1s?
2. **Survival and 3–4 Wizards** in the Duel menu: on the battlescape too (recommended, since they aren't 1v1), or
   keep the battle screen for everything in the Duel menu?
3. **Wounds:** keep the lowest HP you fell to in a won fight (the battle screen's rule) or the HP you end on (the
   field's)? Recommended: the HP you end on: it's simpler, and healing in a fight is worth something.
4. **Off-map fights** (Gilden's road, the forest, the Delve, the Narrows): build battlescape maps for them now
   (phase 5), or leave them on the battle screen until later?
5. **The battle screen toggle:** keep Options → Battles for players who prefer it, or remove it once the rollout
   is done?
