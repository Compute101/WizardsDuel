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

## The minigame (planned, step 2)

- **Bet** on other people's bouts with Yuxx'pukk (odds from the sim, `simMatchN`).
- **Compete** yourself, climbing a ladder of bouts for **respect** (the pit's standing); enough respect earns
  a bout against the champion's warband; beating it offers the Red Tusk as a companion.
- The healer mends you fully after every bout.
- A walkable pit map (sheet 51) and a `bt_pit` battle map for fights on the battlescape.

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

**Art:** prompts in `docs/art-prompts.md` 1m, registered in `js/placeholders.js` (`xg_*`, `arena_pit`,
`sheet_arena`): the champion, the Pit-Mother, the healer, the bookmaker, the brawler, the berserker, the
pit-warrior, a blood-caller (a war-shaman wizard of the old ways, still to write as a wizard), the backdrop
`backgrounds/arena.jpg` and tileset sheet 51. When figures arrive, a cutter puts them in `sprites/arena/` and
the fighters' `sprite` / `face` move to them.

## Next

1. Fighting on the battlescape (more than four seats, via `Explore.fightAway` on `bt_pit`).
2. Free-for-all and three-way bouts in the builder.
3. Companions at a level, and your Explore hero, as seats.
4. The minigame above.
