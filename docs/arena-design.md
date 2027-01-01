# The Arena: the Xangar fighting pit

The user's idea (December 2026): an arena for testing combat balance (duels, party fights, party v party,
parties against differently flavoured groups of fighters) that is also a minigame you can join in.

## Setting

The **Xangar** are one of the orc tribes from the user's old game Elfhome (their banner there was red). They
are an older tribe that the moderate **Urth** pushed to the edges of the Tuskholds, and they keep the old ways
in the Mire: blood, glory and a good fight, **fair and to the finish**, then a drink with whoever's still
standing. Their gear is pit trophies: rust-red leather and iron, plates and helms taken from beaten foes of
every people, red ochre war-paint, ritual scars. Furious but honourable, not raiders. Names use the Axx family
(`Names.orc('xangar', sex)`). The pit's name is still open (Red Wallow?).

People (names are placeholders): **Tugg'rurr the Pit-Mother** runs the pit and takes challengers,
**Yuxx'pukk** keeps the book, **Mother Lagg'virr** is the pit's healer, who mends everyone after every bout for
free (like Canon Marrow in Wrenford), so wounds never carry out of the Arena. **Haxx'rikk'xarr, the Red Tusk**
is the champion: beat his warband and he can join you as a companion.

## The minigame

- **Bet** on other people's bouts with Yuxx'pukk (odds from the sim, `simMatchN`).
- **Compete** yourself, climbing a ladder of bouts for **respect** (the pit's standing); enough respect earns
  a bout against the champion's warband; beating it offers the Red Tusk as a companion.
- The healer mends you fully after every bout.
- A walkable pit map (sheet 51) and a `bt_pit` battle map for fights on the battlescape (both built).

## As built (step 1: the test builder)

🧪 Test → 🪓 The Arena (`Arena.open()`, `js/arena.js`, styles `#arena-overlay` at the end of `css/style.css`).
Two sides built from any roster wizard and any fighter at any `SURVIVAL_LEVELS` level (the Xangar listed
first), six presets (duel, a wizard against a Xangar trio, two wizards against the Red Tusk, wizards 2 v 2, a
wizard against an Echo band, Stillmark against the Tuskholds), AI Normal or Easy, and three ways to run it:
- **⚔ Fight**: you play side A's first seat on the battle screen (`startExploreBattle` with `spar`, so nothing
  carries; its `onEnd` brings you back to the Arena).
- **👁 Watch**: the same with your seat handed to the AI (as `tools/qa/battle.js` does).
- **📊 Simulate**: N bouts silently with `simMatchN` (a two-seat bout's winning seat is mapped to its side).
Every result goes into a ledger per matchup (`wd-arena-ledger`: bouts, side A / B win rates, draws, average
rounds, how many were live); the setup is remembered (`wd-arena-setup`). The battle screen has four seats, so
four fighters at most, side B three at most, and to fight or watch side A's first seat must be a wizard.

New fighters in `fighters.json` (`pit: true`, `explore: true`, stand-in sprites until the art arrives):
`xg_brawler` (HP 36, atk 6, Brute), `xg_berserker` (HP 40, atk 7, Brute), `xg_gladiator` (HP 36, atk 6, Long
Reach) and `xg_champion` (the Red Tusk, HP 64, atk 8, Brute, drawn 1.2 tall). Numbers are first guesses: a
wizard alone beat the Xangar trio 6 of 6, two wizards beat the Red Tusk 6 of 6, so they want raising.

**Art:** prompts in `docs/art-prompts-archive.md` (the women repainted: `docs/art-prompts/arena.md`), registered in `js/placeholders.js` (`xg_*`, `arena_pit`,
`sheet_arena`): the champion, the Pit-Mother, the healer, the bookmaker, the brawler, the berserker, the
pit-warrior, a blood-caller (a war-shaman wizard of the old ways, still to write as a wizard), the backdrop
`backgrounds/arena.jpg` and tileset sheet 51. When figures arrive, a cutter puts them in `sprites/arena/` and
the fighters' `sprite` / `face` move to them.

## As built (step 2: the Pit, betting and the respect ladder)

The Arena opens on a **🪓 The Pit** tab (the test builder is the **🧪 Test bouts** tab). Standalone for now,
like the Forest and the Delve before they joined Explore: its own purse and respect in `wd-arena-pit`
(`pitLoad` / `pitSave`), money in pennies through `Money`, starting with two shillings (`START_PURSE`). You
pick which roster wizard steps into the sand; respect and purse are yours, not the wizard's.

- **The book** (Yuxx'pukk): a card of three bouts between strangers (`randomBout`: a roster wizard against
  another wizard 30% of the time, else against one of `BOOK_BOUTS`, the Xangar groups the ladder's tuning
  found close; a wizard against one or two plain Xangar priced 1.1× against 11×, not worth a bet).
  **Odds** (`priceBout`): side A's chance from the ledger's bouts of that matchup topped up to `ODDS_SIMS` (16)
  fresh sims, with a little doubt either way (+1 / +2), clamped 8–92%, paying `HOUSE` (0.88) of the fair
  price, at least 1.1×. Stakes 3d, 6d, a shilling, five shillings, a crown (`STAKES`, not more than your
  purse), one bet a bout. Each bout is **👁 Watched** live (the AI plays both sides on the battle screen) or
  **⚡ Settled** with one silent sim; a draw gives the stake back. Next card once every bet is settled. Every
  bout, priced or played, goes into the test ledger too.
- **The respect ladder** (Tugg'rurr the Pit-Mother, `LADDER`): six rungs, each a spar on the battle screen
  (⚔ Fight, or 👁 to let the AI fight your seat). A first win pays the rung's purse and its respect and opens
  the next; a rung fought again pays half its respect (`REFIGHT_RESPECT`) and no purse; a loss costs 1 respect
  (`LOSS_RESPECT`). Respect tiers (`TIERS`): Grub 0, Bloodied 3, Pit-Kin 7, Red-Handed 12, Sand-Sworn 20.

  | Rung | Foes | Purse | Respect | A lone wizard wins |
  |------|------|-------|---------|--------------------|
  | 1 First Blood | brawler | 2s | 1 | ~100% |
  | 2 Two at Once | Veteran brawler, Elite pit-warrior (both Elite till the brawler learnt Takedown) | 3s | 2 | 82% |
  | 3 Berserker's Due | Veteran berserker, Veteran brawler (Elite till they learnt Cleave) | 5s | 3 | 64% |
  | 4 Three of the Wallow | brawler, berserker, pit-warrior | 8s | 4 | 49% |
  | 5 The Veterans' Ring | the three as Veterans | 12s | 5 | 39% |
  | 6 The Red Tusk's Warband | Veteran Red Tusk, brawler, pit-warrior | 2c | 8 | 29% |

  Win rates: 12 roster wizards, 6–8 bouts each, Normal AI both sides (December 2026). The sixth rung needs
  `CHAMP_RESPECT` (12) as well as the fifth beaten, so a run with losses fights a rung or two again first.
  Beating it sets `champ` (🐗 Tusk-Friend): the Red Tusk says he'll walk with you, which becomes a real
  companion once the Pit is in Explore.
- **The healer**: every bout is a spar (`startExploreBattle` with `spar`), and Mother Lagg'virr's line follows
  each result (`HEAL_LINES`).
- Tests: `Arena._pit()`, `_ladder()`, `_rungResult(r, won, first)`, `_settle(i)`, `_newCard()`.

The fighter numbers were left alone: one or two Xangar at any level barely trouble a wizard, and three at once
are a real fight, so the ladder is tuned by levels and numbers of foes.

## As built (the art)

The user's art arrived in December 2026: all eight Xangar (`sprites/arena/source/`, cut by
`python3 tools/cut_arena.py` into `sprites/arena/<id>.png` and `portraits/small/<id>.jpg`), the pit backdrop
(`backgrounds/arena.jpg`, 1672×941, used for every Arena bout and as the `xg_*` fighters' `arena`) and the pit's
tileset (`sprites/ruins/tileset51_source.png`, saved, not yet cut). Mother Lagg'virr and the blood-caller have
sprites but no role on screen yet; the blood-caller still needs a fighter or wizard entry.

**Red skin (the user's, from the old game):** the figures were painted grey-green in red cloth, so
`tools/cut_arena.py` recolours them as it cuts them (`redden`): bare skin red, red cloth, crests and war paint
black, so the skin isn't lost in red rags. The blood-caller's fire, the blood on the Red Tusk's axe and the healer's
crosses stay red. The same recolour does every other tribe
(`TRIBES`, `--tribes out.png`), so the men's first pictures are now
spare for generic orcs: the user has repainted the five men with horns, `source/horned/`. `source/` keeps the original colours (`--as-painted` cuts them that way). After re-cutting, run
`node tools/make_card_art.js` for the trading cards.

## As built (the walkable pit in Explore)

🧪 Test → 🪓 **Walk the Pit** (`Explore.open({pit:true})`, its own save slot `wd-pit-slot`, a random graduate the
first time) opens **the Red Wallow** (`maps/xangar_pit.json`, built by `tools/mapgen/xangar_pit.js` from sheet 51,
`ruins51`, pieces `xg*`; ground kinds `U` pit mud and `Z` marsh grass in `js/explore.js` / `GROUND_PIECE`; sizes,
footprints and torches in `js/explore_pieces.js`; backdrop `ARENA_MAPS.xangar_pit` = the pit painting). The ring
is painted at the heart of a stake-walled pit, the stands and the shut Champion's Gate along the north, the open
Sand Gate in the south wall, and outside it the camp: Tugg'rurr's tent, Yuxx'pukk's book stall, Mother
Lagg'virr's hut, the cauldron and feast table, huts round the edge, dead wood and marsh. The south causeway leads
to the Mire (`tusk_mire`, spawn `camp`).

Its people (`js/explore_pit.js`, `ExplorePit`, hooked into `js/explore_folk.js`'s `Elf()` list): **Tugg'rurr**
(🪓 The respect ladder) and **Yuxx'pukk** (🎲 See the card) open the Pit (`folkApi.arena` → `openArena` in
`js/explore/world/minigames.js` → `Arena.open({explore})`): your own wizard (no picker), Explore's purse, the Pit's state in the
save as `quests.arena`, no Test tab or Start afresh. Bouts are spars on the battle screen (Explore's screen hidden
meanwhile, `leave` / `back`), so wounds never carry. **Mother Lagg'virr** heals the whole party free
(`healFull`). The Red Tusk stands by the Champion's Gate (a Tusk-Friend line once his warband falls) and four
Xangar stand about (brawler, pit-warrior, berserker, blood-caller), all on the user's art.

**The Red Tusk as a companion:** once his warband falls on the respect ladder (`champ` in `quests.arena`),
talking to him by the Champion's Gate offers 🪓 Walk with me: he joins as a named companion (`COMPANIONS.red_tusk`
in `js/explore/party/companions.js`, home `HOMES.pit`, the Red Wallow's Sand Gate), a fighter (`base: 'xg_champion'`, Veteran,
3 wins) who never dies (struck down, Wounded till a night's sleep) and grows by wins like the Mainland's
companions. His figure leaves the gate while he's yours (`ExplorePit.absent`); sent home he waits on the sand.
Lines, waiting lines, tastes (likes a fair fight and mercy: `crew`, `mercy` up, `zeal` down), gifts (ale, fire
spill), reactions and walking out are in `js/explore_party.js` / `js/companion_talk.js`. **Banter** (`BANTER`
there): three exchanges each with Sylvara and Durin, two with Wil / Nell, Thessaly and the Spirit-Speaker (the
Urth pushed the Xangar to the Mire), one each with Brask, Oddny and every other Mainland companion.

**On the world map** (the user's choice, December 2026: by sea from Gilden, ahead of the rest of the Mainland):
the Red Wallow is a place of kind `abroad` in `maps/world.json` (`red_wallow`, `sea: 'gilden'`, seen from Gilden),
drawn as a red-sailed ship off the map's south edge with a dotted sea-lane from Gilden; no road goes there, so the
panel says ⛵ Take ship at Gilden. Gilden's Harbourmaster sells passage on the Xangar pit-boat (`pitBoat`,
`PIT_FARE` 15 shillings, not Varenne's prices): a night's crossing below deck (a camp's sleep), ashore on the
sand. Yuxx'pukk sells the way back (`boatHome`, 15 shillings) to Gilden's new `quay` spawn by the Harbourmaster.
The causeway into the Mire is still the pit's map exit.

**Music:** `audio/xangar_pit.mp3`, an 88.9 s drum loop from `python3 tools/music/xangar_pit.py` (`--check`, `--x3`; FluidR3; the user asked for the pit's own drum music): an original groove, not the Corvanthe theme or its 3+3+2, a lurching stomp in 4/4 at 108 (the off-beat "and-a" kick), the GM kit with hand drums, claps and stamps, taiko and tom rolls, war-horns (trombones and tuba) calling on E with a flat second and flat fifth, the stands grunting "Hu!" and chanting two notes, over a low drone: Gathering (one great drum like a heartbeat), The Call, Blood-call, The Bout (horns a step up, crashes), Breath (the healer's moment, back to the heartbeat). Levelled to −19 dB with the limiter worked round the loop; the map plays it (`m.music` in `tools/mapgen/xangar_pit.js`).

**Bouts on the battlescape (built, step 3):** every live bout (Fight and Watch on the test tab, the book's 👁 Watch, the ladder's rungs) is fought on `bt_pit` (`tools/mapgen/battle.js`): the painted ring inside the stake wall, the stands and the shut Champion's Gate to the north, braziers, gong, rack and trophies, the Xangar's huts beyond the wall, which is blocked off so the fight stays in the pit. `liveBout` in `js/arena.js` calls `Explore.fightAway` with `spar` (fought at full HP, no carried wounds or belts, no foes added for a big party), `auto` for Watch (the AI plays your seat from the first round) and `guest` outside Explore; a live bout takes eight fighters, six a side. If the battle map can't start, the battle screen takes it (`screenBout`, four seats). Simulations and the book's odds still use the duel engine's four seats.

## Next

1. ~~Fighting on the battlescape (more than four seats, via `Explore.fightAway` on `bt_pit`).~~ Built.
2. Free-for-all and three-way bouts in the builder.
3. Companions at a level, and your Explore hero, as seats.
4. The Pit in Explore: a walkable pit in the Mire (sheet 51), Explore's purse, the Red Tusk as a companion,
   bouts fought on the battlescape (`bt_pit`), your companions in your corner for later rungs.

### Party bouts (built)

From the walkable pit, with companions in your party, the Pit bar has a toggle: 🧍 Alone or 👥 With the party.
With the party, every fit companion fights ladder bouts beside you at full HP (a spar: nothing carries out, wounds
and guards untouched), and Tugg'rurr sends one more Xangar for each of them, copies of the rung's own fighters,
strongest first and never the Red Tusk himself (`rungFoes` in `js/arena.js`). Prizes and respect are the same. Party bouts are noted in the ledger
under their own key.

**Tuning, after armour and techniques (31 December 2026).** `node tools/qa/strength.js pit <rung> <companions> [n]`, the AI
playing every seat, 6–8 bouts a cell, so read them as ±20%. The extras sent (`PARTY_EXTRA`) are in brackets:

| | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| Alone | 7/8 | 7/8 | 6/8 | 5/8 | 9/16 |
| 1 companion | 6/6 (+1) | 8/8 (+1) | 6/6 (+1) | 5/6 (+1) | 3/6 (+1) |
| 2 companions | 6/6 (+2) | 8/8 (+2) | not run | 4/6 (+2) | 5/6 (+2) |
| 3 companions | 4/6 (+5) | 5/8 (+5) | 6/6 (+5) | 5/6 (+4) | 6/6 (+4) |
| 4 companions | 6/6 (+6) | 8/8 (+6) | not run | 3/6 (+7) | 5/6 (+7) |
| 5 companions | 5/6 (+8) | 8/8 (+8) | 6/6 (+8) | 6/8 (+9) | 3/6 (+11) |

What changed: the third rung's Elites had learnt Cleave and beat a party of four 5 times in 6, so they're Veterans now;
the Red Tusk's warband used to be padded out with copies of him (1 win in 6 with one, two or three companions). Before:

**After the wider techniques** (Protect, Taunt, Takedown, Second Rank …): alone, rung 2 fell to 9/18 with both at Elite, harder
than rung 3, so the brawler is a Veteran now (16/16); rung 3 18/18, 4 8/8, 5 16/28, 6 5/8. With three companions: rung 3 3/5,
5 5/5, 6 5/5. `PARTY_EXTRA` unchanged.

**After the physical techniques** (one at random at Veteran, a second at Champion): alone, rung 3 8/8, 5 16/35, 6 4/8; with three
companions rung 5 5/5, 6 5/5. Nothing retuned.

**After the weapon pairs were tuned:** alone, rung 3 7/8, 5 7/20, 6 6/14; with three companions rung 5 7/8, 6 8/8. Nothing retuned.

**Tuning (December 2026, before armour).** Measured on the battlescape, the AI playing every seat (the pit's Random Graduate as
the hero; Durin, Sylvara, Thessaly and the Red Tusk as companions), 8–10 bouts a cell, so read them as ±15%:

| | Rung 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Alone | 100% | 90% | 90% | 80% | 50% | 50% |
| 1 companion, +1 | | 80% | | | 70% | |
| 1 companion, +2 | | 30% | | | 30% | |
| 2 companions, +2 | 100% | 100% | 80% | 90% | 90% | 70% |
| 2 companions, +3 | | 50% | | 60% | 60% | 50% |
| 2 companions, +4 | 90% | 30% | | | | |
| 3 companions, +4 | | 100% | | 100% | | |
| 4 companions, +2 / +4 | | 100% / 100% | | 100% / 100% | | 100% / 100% |
| 4 companions, +6 | | 87% | | 100% | | 37% |
| 4 companions, +8 | | 25% | | 50% | | |
| 5 companions, +6 | | 75% | | | | 100% |
| 5 companions, +8 | | 87% | | 100% | | 62% |
| 5 companions, +9 | | | | | | 50% |
| 5 companions, +10 | | 25% | | 62% | | 12% |

Adopted (`PARTY_EXTRA`, companions → [rungs 1–4, rungs 5–6]): one +1 / +1, two +2 / +3, three +5 / +5, four +6 / +6,
five +8 / +9 (Aurelia stood in as the fifth). One more Xangar is a big step: every cell above swings 40–60 points between neighbouring
counts, so it's matched to the nearest step, not exactly. The two elites of rung 2 are the most sensitive. Real
parties vary (a levelled Red Tusk is far stronger than a new companion), so it errs a little easy.
