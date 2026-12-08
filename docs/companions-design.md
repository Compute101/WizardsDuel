# Companions

The people who travel with you. A plan (December 2026), not built beyond what "As it is now" says. The user's
prompt: you can't do much with companions at present; they're a big part of the Front Lines; perhaps the ending
you reach decides who joins you. Decided so far (the user): **Albran companions stay in Albra and the Mainland has
its own** (`docs/frontlines-design.md`, "Companions: two sets"); everyone gathers at Corvanthe in a later chapter
to go into the Wound. **Open questions are marked ❓** with a suggested answer.

## As it is now (December 2026)

- **The list:** `allies` in the Explore save, at most `MAX_ALLIES` (2): `{key, name, level, hp, wizard}`.
- **Who joins:** a wounded gleaner found in a room (talk to them), **Sylvara** (the Moriquende's best ending, The
  Wood in Song), **Durin** (the Delve at a Hold of Renown or better), **Wil / Nell Ashby** (talked down in the
  Year's finale), Rubi's **war badger** (lent at Anvilmoot, Badger-friend). A Favoured Gilden house's wizard rides
  with you on a charter, for that job only.
- **In fights:** they fight beside you, played by the AI: on the battlescape as your team (`allyUnits`, the team
  AI, your Captain's orders) and on the battle screen when seats allow. Wizards use their roster wheel (Wil / Nell
  their known magic, `allyKnown`). They keep their wounds between fights and heal when you sleep.
- **What's missing:**
  - They **aren't on the map**: they don't walk with you, and you can't talk to them.
  - **A companion who falls is gone for good**, Sylvara and Durin included ("You leave them where they lie"), and
    **Send home** in the satchel deletes them too: there's no way to get either back.
  - They never level up (`level` stays 0), have nothing to say about what you do, and have no stories of their own.
  - You can't steer them in a fight beyond the four Captain's orders.
  - The Front Lines doesn't use them at all: the campaign's squad is its own conscripts.

## The plan

### 1. Who can be a companion

Two kinds, treated differently:
- **Companions** (named, story characters: Sylvara, Durin, Wil / Nell, and the Mainland's below). **They never
  die.** A companion who falls in a fight is **struck down**: out of the fight, back on their feet at a quarter HP
  afterwards, and **Wounded** (can't fight) until you've slept a night. ❓ Suggested: yes, never die; the user's
  Delve rule ("no disaster may ruin a game beyond recovery") points the same way.
- **Hirelings** (gleaners, conscripts, a lent badger): can die, as now. That's where the losses live.

### 2. The party

- **Size:** ❓ Suggested **3 with you** (you and 2 companions) as now, plus hirelings up to 2 more on the
  battlescape only (the battle screen has no room for them). The battlescape has no seat limit, but more than four
  on your side makes every fight easy and slow.
- **Where they wait:** a companion not in your party waits at a **home**: in Albra, the Wren's Nest in Wrenford
  (Sylvara and Durin can also be found at Elfhome and Stonedeep); on the Mainland, the camp (during the Front
  Lines) and later a safe house. Swap who walks with you there. **Send home** sends them to that home, not out of
  the game.
- **Sides of the Narrows:** each companion has `home: 'albra' | 'mainland'`. Crossing swaps the party (Albran ones
  stay at the Wren's Nest, Mainland ones wait at the camp). The satchel's Companions tab lists everyone: your
  party, then the rest with where they are.

### 3. On the map

- **They walk with you**, on your trail like a crew's followers (the crews already do this: `trail` in
  `js/explore.js`), and stand about you when you stop. Indoors they come in with you.
- **Talk to them** (tap one, or a 💬 in the satchel): a line about where you are (each has a few per place kind:
  Wrenford, the ruins, the forest, a tavern, the March), their view of the last big thing you chose, and their own
  quest when it's ready.

### 4. In fights

- They fight as now (the team AI, your Captain's orders), plus:
- ❓ **Lead them yourself** (field battles): a toggle per companion, **Trust** (the AI plays them, the default) or
  **Lead** (you move them and pick off their own wheel on their turn, after yours; their casts use Quick cast, so
  you're not doing four minigames a round). Suggested: yes; it's what the Front Lines' "Squad control" still-to-do
  asks for, and it makes their own abilities something you learn.
- **Growth:** companions rise through the levels with you (`SURVIVAL_LEVELS`: Veteran, Elite, Champion) by fights
  won together; a roster wizard's level adds HP as it does for fighters.
- **Combos** (later): pairs who fight well together get a line in `aiComboPick` style (Sylvara's Oakhide on
  Durin's front line, Corra's traps where the Tuskholder draws foes).

### 5. Regard (light)

Each companion has a **regard** for you, −5..5, moved by your big choices: the Front Lines' zeal and mercy, a
Gilden house you favour, the Delve's Heart, the forest year. It shows as a word (Wary / Steady / Warm / Devoted).
Warm unlocks their quest; at −5 they leave (to their home, and can be won back). Kept light, the way the user
wants the politics kept light: no romance, no long approval sums. ❓ Suggested: yes, a small number.

### 6. Their own quests (later)

One short quest each, unlocked by regard: Sylvara's (the Wildwood west of the Moriquende), Durin's (the Ledger of
Grudges), Wil / Nell's (Clemency, their sister in the Wound), and the Mainland ones below. They're also the reason
everyone comes to Corvanthe at the end.

## The Front Lines: your ending decides your companion

The user's idea. Each act's ending gives you a different Mainland companion, so how you played is who walks with
you afterwards, and the zeal endings give you **Dominion** companions, harsh ones, the mercy endings their victims
or enemies. A companion from one act's ending **joins the next act's squad** as an extra seat (and stays with you
on the Mainland after the campaign).

| Ending | Companion | Who | ❓ |
|---|---|---|---|
| **Act I: The Turned Coat** (mercy 4+, you go over) | **a young Spirit-Speaker of Hollin Hold**, Urzog's apprentice | an orc shaman (a new wizard, the Tuskholders' word-of-mouth magic: Earth and Spirit; art needed). Your guide into the Tuskholds and Wyrmreach | name from `Names.orc('urth')` |
| **Act I: The Furrow Truce** (the parley) | **a hold-warden** sent with you as the truce's witness | an orc soldier companion (the `tusk_guard` fighter as a named character): steel, bone and fur | |
| **Act I: The Spirit-Speaker Goes Home** | none at once; **Urzog himself** comes to find you in Act III, once | a guest for one fight, not a companion | |
| **Act I: Hammer of the March** (chains) | **Malachar the Relentless**, who takes a liking to you | the roster wizard, as a companion: approves zeal, despises mercy | Malachar as a companion? |
| **Act II: New Chains** | **Frederick the Black**, sent from Varrow to watch you | the roster wizard; furious, loyal to the Creed until it fails him | Frederick as a companion? |
| **Act II: The Open Gaol** | **the staff-maker**: the Stillwater prisoner whose initials were scratched under the silence staff's grip (Act II's first choice) | a new wizard who made weapons against magic for years and wants to unmake them (Dispel-heavy; art needed) | |
| **Act II: The Wardbreaker** | the staff-maker, and, if you hid Nettle, **her mother, the hedge-witch**, who came looking | two new wizards; Nettle herself is a child and stays a child (a later quest, not a fighter) | |
| **Act III: The Deep Stair** (Corra spared) | **Corra**, the deep dwarf trap-warden | a new fighter-mage: lays traps on the battlescape (the Rune Stair's `TRAPS`, for your side); loathes daylight (weaker outdoors by day?) | |
| **Act III: The Far Side** | **your sergeant**: the best surviving conscript of your squad, by name | a hireling made a companion: never dies from here on | |

Also, whatever the ending: **your sergeant** is offered at the end of any act if they survived it (the conscript
with the most skirmishes behind them), so every player leaves with someone.

On the March, `wizard` companions need: a character entry (sprite, face, HP, a wheel with three signatures, like
Urzog's `URZOG` registered at runtime), `fighters.json` entries for the fighter ones, art (prompts to
`docs/art-prompts.md`, stand-ins registered in `js/placeholders.js`), and balance with `tools/balance.html` if
they ever appear in the duel roster (suggested: they don't).

## Build order

1. **Companions never die; Send home sends home.** Struck down → Wounded till a night's sleep; a `home` on each;
   the satchel lists those waiting. (Small, and fixes the worst of it now: losing Sylvara for good.)
2. **They walk with you and talk.** The trail, tap to talk, lines per place kind for the four Albran ones.
3. **Party and homes.** Swap at the Wren's Nest (and Elfhome, Stonedeep); the Narrows split (with the Front Lines'
   voyage).
4. **Lead or Trust** in field battles, and growth by level.
5. **Front Lines companions by ending**, joining the next act's squad; the sergeant.
6. **Regard**, then their quests.

## ❓ Questions for the user

1. **Never die** (struck down and wounded instead), with hirelings still mortal?
2. **Party size:** you and 2 companions, plus hirelings on the battlescape?
3. **Lead or Trust:** take a companion's turn yourself in field battles?
4. **Malachar and Frederick** as companions after the zeal endings, or new Dominion characters?
5. **Regard:** a small number that can make a companion leave, or no approval at all?
6. The **endings table**: any you'd swap? (Especially Nettle: she's eleven, so her mother joins, not her.)
