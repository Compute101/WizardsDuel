# Gilden — design

Albra's richest city, on the south-east coast where the Narrows meet the Wolf Sea (`docs/world-design.md`,
"Albra and its seas"). The Ore Road comes down to it from Hollowmere through Chepstead; the Mainland's trade
comes ashore on its quay; the gnome airships moor on its Skyport and fly no further north. The name was a
placeholder ("Gilden?") until now; it's used as is.

The user's brief (November 2026):
- a rich merchant city with **a large docks district**;
- **charter as an escort** for merchant caravans of one of the houses, working the Ore Road from the mountains
  (stone, ore and other goods);
- **merchant families at each other's throats**: jobs for one upset the others; **each house has a powerful
  wizard and employs lesser wizards**;
- the houses may **enlist bandits** to attack your caravan, or **attack you themselves** if they really
  don't like you;
- **Thessaly** is there with her quest (not decided yet);
- from here you can **charter a boat to the Mainland**, or buy **a ticket on a gnome airship** if you have
  the gold.

## The city

`tools/mapgen/gilden.js` → `maps/gilden.json`, 64 × 50 tiles, a safe town (`safe`: no Echoes, rooms hold no
fights). North to south:

| Where | What's there |
|---|---|
| **The Caravanserai** (north-west, in at the Ore Gate) | the caravans' yard: covered wagons, ore carts, sacks; **the Charterhouse** and **the Charter Board** (Ezra Pollock, Master of the Charterhouse) |
| **The Hill** (Hill Street, along the north) | four palaces in their gardens, each with its banners: **Ashcombe Hall**, **Vellacourt House** (Thessaly's: banners down, gate chained), **Varenne House**, **Quarrender House** |
| **The Skyport** (Beacon Hill, north-east) | the gnomes' **Mooring Mast**, wind kites, porters' cargo, **the Sky Office** (Tibbet Quillaby) |
| **The middle** | **Exchange Square** with **the Gilded Exchange** (the houses shout prices under its dome at noon) and **the Guildhall**; **Counting-house Row** |
| **The Docks** (the whole south half) | **the Ropewalk** (chandlers, dockers' lodgings), **the Salt Purse** (the dockers' tavern: sleep there), **the Fish Market** (Mag Thrush the fishwife, who hears everything), **Customs Square** and **the Customs House**, the Old Man of the Narrows (a sea-god statue), **the Narrows Office** (Varenne's shipping office), a harbour tower, **Fettle's Yard** (the last independent shipyard: a hull on the slip), **the Long Quay** (three rows of granite with cranes, cargo, nets, a quintessence strongbox under guard; Captain Morwen Hask, the Harbourmaster), **five piers** into the harbour with boats, and **the mole** with **the Harbour Light** |

Ways out: the Ore Road north (to the world map: Chepstead, Hollowmere) and the Coast Road west (to
Ferryhythe, not built). On the world map Gilden is a new place kind, `port` (a ring wall, towers, a dome and an
anchor, a gold glow), and the sea now has a southern coast with **the Narrows**; **Chepstead** is a wayside inn
(`kind:'inn'`) between it and Hollowmere, about 10 hours on foot each way.

## The houses

Three great houses and a fallen fourth. Each great house has a head, a **house wizard** (its "powerful
wizard"; see House wizards below) and a **hired mage** of its own (a painted wizard, `gd_hire_<house>`, the "lesser wizards"
that ride with bandits for it). Each feuds hardest with one other (a cycle):

| House | Mark | Trade | Head | House wizard | Feuds hardest with |
|---|---|---|---|---|---|
| **Ashcombe** | a flame over a hammer (red) | copper, tin and quintessence down the Ore Road | Dame Constance Ashcombe | **Grozdak Emberfist**, the Forge-Mage (an orc) | Varenne (who toll every cart that reaches the quay) |
| **Varenne** | a silver anchor (blue) | the fleet, the Varg sea-toll, the southern run | Gaspard Varenne | **Vigdis Tidegrim**, the Sea-Witch (a Varg) | Quarrender (airships against ships) |
| **Quarrender** | a winged scale (purple) | banking; agents of the gnome airships | Perpetua Quarrender | **Nimble Cogglesworth**, the Windwright (a gnome) | Ashcombe (both want the quintessence) |
| **Vellacourt** (fallen) | a gold coin | none now | **Thessaly** | herself | all three |

House Ashcombe was already in the game: Master Orme in Hollowmere is its factor. The Remnant Library's book
*Gilden: the Golden Ledger* has a chapter on "the House of the Gilded Daughter" cut out with a razor; that is
the Vellacourts.

### House wizards

**Three original wizards, designed by the user** (November 2026; the names are Claude's placeholders, to rename
freely). Frederick the Black and Malachar the Relentless were the first idea; the user moved them to the Brazen
Dominion's service on the Mainland instead (`docs/world-design.md`). Korvath was on Quarrender's board at first;
the user replaced him too.

**The rule (the user's):** house wizards are Gilden's own characters, never roster wizards, because the roster
are wizards you can play or recruit and a house wizard never joins you (riding with one caravan isn't joining).
They live only in Explore, like the bandit mages: not on the character screen, no tabletop cards, and not held to
the roster's ±8%.

| House | Wizard | Who | Kit (`MAGI` in `js/explore_gilden.js`) | HP / Attack | Barred |
|---|---|---|---|---|---|
| Quarrender | **Nimble Cogglesworth**, the Windwright | a gnome air mage of Gimbaldry. Gnome airships fly by Air magic and must carry an air mage at all times; he's done the Long Loop (round the Dominion, which would conscript him) ninety times, and Quarrender rents him between ships | **Gale** (his own: a Dispel curse, 4 air a round × 4); Downdraught (Air strike 15); The Envelope (Air ward 30) | 66 / 3, drawn small (0.6) | Earth |
| Varenne | **Vigdis Tidegrim**, the Sea-Witch | a Varg pirate witch who came over to Varenne: she collects her own people's sea-toll now, and keeps a share | **Drown** (her own: a Dispel curse, 4 water a round × 3 and a silence, half the foe's spells fail × 2); Rogue Wave (Water strike 16); Sea-Fog (Water ward 30) | 72 / 5 | Fire |
| Ashcombe | **Grozdak Emberfist**, the Forge-Mage | an orc forge mage, a warrior wizard: strong and tough. He weathers your magic and blows and beats you hand to hand | **Forge-Fists** (a Protection buff: every Attack also burns for 6 fire, magic so a ward stops it, until dispelled); **Forged Hide** (his Steelhide: 2 mana, soaks 25); the usual wheel wards; the **brawler** AI | 80 / 6 | Water |

New in the battle engine for them (`js/game.js`): a curse can carry more effects (`also` on a signature's `el`,
each added with its own id and scaled by ring: Drown's silence); the `forgefist` buff (`fire` added to every plain
Attack that isn't Guarded or Vanished, after the blow, as magic fire; in `executeAction`); and `aiBrawler` on a
character (`AI_BRAWLER`: more Damage and Protection picks, Attacks 55% of his Damage picks and 85% with Forge-Fists
lit, keeps his skin up whatever's coming, lights his fists before anything else). In the sim his picks are Attack
26%, Ward 16%, Steelhide 14%, Forge-Fists 9%.

**Strength** (`simMatch`, 160 games each against ten roster wizards, Normal AI; Malachar, a balanced roster wizard,
wins 43% against the same field): Cogglesworth 43% at HP 66 (22% at 46), Grozdak 43% at HP 80, Vigdis about 35%
at HP 72 with 17% stalemates (Drown's silence and her ward drag games out; more HP barely moved her wins).

What each does in the game:
- stands on the Hill outside the house's palace, and talks (friendly, then cold below −3);
- rides with the bandits against your caravan when the house's standing with you is −8 or worse (at −6 and −7
  it sends its hired mage instead);
- rides with your caravan as an ally, once a run, when the house is Favoured (+6).

### Standing

`quests.gilden.st[house]`, from −10 to +10, starting at 0 (`TIERS` in `js/explore_gilden.js`):

| Standing | Tier | What it means |
|---|---|---|
| −6 or less | **Enemy** | its bravos jump you in Gilden's streets (at most every 12 minutes of play); its hired mage rides with the bandits on your charters, and at −8 its house wizard |
| −5 to −3 | **Cold** | it won't hire you; it pays bandits to hit your caravans |
| −2 to +2 | **Neutral** | business is business |
| +3 to +5 | **Trusted** | its charters pay 25% more; Varenne's passage is cheaper |
| +6 or more | **Favoured** | its house wizard rides with your caravan once a run; Quarrender's airship tickets are cheaper |

A charter for a house: **+2** with it, **−2** with the house it feuds hardest with, **−1** with the third. A
lost cargo: **−2** with your employer. A **gift** to a head (20 gold) mends one point, only while below 0.
Mag Thrush the fishwife tells you where you stand; so does the satchel's journal.

## Charters (escorting caravans)

The Charterhouse posts one charter per house that will hire you (`offers`), reposted every 15 minutes of play
and after every run:
- **the Chepstead run**: 2 days (to Chepstead and back), base pay 22;
- **the Hollowmere run**: 4 days (Chepstead, Hollowmere, Chepstead, home), base pay 44;
- danger 1–3 (⚔), +9 gold a point; strongbox, coin and credit cargoes +6; Trusted ×1.25.

Taking one: you sleep in the Charterhouse loft and leave at 06:00. Each leg is half a day on the road, a
chance of **ambush**, the other half, then a night at the stop (sleep to 60%). Ambush odds: 22% + 10% a point
of danger, +12% for each Cold house and +22% for each Enemy house that isn't your employer, at most 80%.

An ambush is a battle on the road backdrop: 2 bandits (3 at danger 3, or when a house is paying), soldiers,
archers and halberdiers at a level set by the danger and how far into the run you are; the caravan's guard
fights beside you when there's a seat; a Favoured employer's house wizard takes that seat instead. Win:
the bandits' purses, and if a house paid them, **a purse of new coin stamped with its mark** (you've caught
it: `sponsors`). Lose: the cargo is gone, no pay, −2 with your employer, and you're brought home.

### Tuning (first pass, not yet simulated)

Pay is about a potion and a half a day at danger 1, three at danger 3. A wizard who only rides for one house
drifts to Cold with that house's rival in about three runs, and Enemy in five, which is the point: you have to
choose, or spread your work, or pay gifts. Worth a sim later (`tools/`), like the forest's.

## Passage

**Built:** the offices sell passages on the Mainland's chart (`docs/mainland-design.md`, "As built: the chart and the
crossing"); each opens once its port has a map. The Kold's ice-boat to Tuskhaven was added.

- **The Narrows Office** (the Harbourmaster): Halemouth 40 gold (2 days; Stillmark: magic banned, baggage
  searched), Brassmouth 70 (5 days; the Dominion drafts wizards), the Reaver Isles 90 (4 days). Varenne Trusted
  ×0.8, Cold ×1.5.
- **The Sky Office** (the gnome): Grukmoot in the Tuskholds 250 gold (3 days aloft), Gimbal by the Long Loop 400
  (6 days). Never the Dominion: it would conscript the gnomes' air mages (the user, December 2026).
  Quarrender Favoured ×0.8, Cold ×1.5.

**Nothing sails or flies yet**: the Mainland isn't built, so the buttons show the prices greyed out.

## Thessaly

Thessaly Vellacourt stands outside her own chained gate with her two hired bodyguards (Brask, a Varg, and
Oddny; halberdier stand-ins, as at her duels). Built: her introduction and her house's story. Seven years ago
every Vellacourt ship sank on one calm night; by morning Ashcombe had their quay, Varenne their ships' names
(new hulls sailing under them), Quarrender their debts, and someone cut them out of the Golden Ledger. She
means to find out which house did it, and to have it all back. She'll have work "when you've earned enough of
their trust to be let into their counting-rooms". If you met Ponder at Wrenford she tells you he has something
of hers (her duel rival line: "Thief! Hand back what you pocketed.").

**She joins you as a companion** after a good Vellacourt run (below), which she asks for once any great house
trusts you (`docs/companions-design.md`, "As built (Thessaly)"), and Brask and Oddny come with her. She's scheming to bring the three houses down and
restore House Vellacourt; you are her way into their counting-rooms. Her Explore ability is Control (an enemy
fights for her for one turn).

**Her quest** was the user's to choose. The shapes first offered (the design below joins them):

1. **The Drowned Fleet (an investigation):** charters and Trusted standing get you into each house's
   counting-room; each holds one piece (a ledger page, a bill of sale, a salvage licence). The fleet was sunk by
   a sea-mage (Varenne's house wizard? a hireling?) paid with Quarrender credit, on Ashcombe's information. Ends with a
   choice: give the proof to the Exchange (all three houses fall a tier and Vellacourt reopens), sell it to one
   house, or burn it.
2. **The Pocketed Seal (with Ponder):** what Ponder pocketed was the Vellacourt seal, which proves the house's
   charter and is worth a fortune to whichever house holds it. Find Ponder (met at Wrenford, `metLater`),
   get it back or let him keep it; the houses send bandits after whoever carries it.
3. **Rebuilding a House:** Thessaly hires you as the house's first escort: her own charters (run from the
   Charterhouse, standing with "Vellacourt"), and every run for her lowers all three great houses. Ends with her
   gate unchained and a fourth palace back on the Hill (a big end-game for the city).
4. A mix: 1 to find the truth, 3 to rebuild, 2 as a side thread when Ponder turns up.

### The Vellacourt run (how she joins, built December 2026)

The user's rule: no companion just joins you; Sylvara joins through the forest year and Durin through the
Delve, so Thessaly joins through the caravan game. Once any great house trusts you (`THESS_JOIN` 6), 🤝 Travel
together at her gate gets her proposal: she won't follow a wizard she hasn't watched, so she rides on your next
charter, with Brask, Oddny and an iron-bound chest of hers, and keeps a little ledger
(`quests.gilden.vr.stage`: `asked` → `riding` → `joined`, or back to `asked` after a poor run, or `taken`).
Code: the "Vellacourt run" section of `js/explore_gilden.js` (`VR`, `VR_ADVICE`, `VR_GRADE`, `vrStart` …
`vrJoin`), hooked into `offerDetail`, `startCharter`, `runLeg`, `finishCharter`, `absent`, `thessalyTalk` and
`journal`; the run's state is `run.vr`.
- **She's hunted:** every leg's ambush odds go up by `VR.hunted` (0.15). She and her guards fight beside you in
  every ambush as a guest (`folkApi.guestUnit`: her party fields and magic without joining you), and their wounds
  carry through the run (`report` on `api.battle`, which `awayStory` calls with the allies' HP and guards;
  `vrReport`). Her guards mend `VR.mend` (10%) a night.
- **Her road (her advice):** before each leg she suggests a road (`VR_ADVICE`). Three are good (the Fallow lane,
  Tenpenny ford, through Gallow Copse after dark: fewer ambushes); three are for her own ends (the old yards, the
  Copley tolls, the chapel at Drownhithe: no safer, and they cost tolls or hours on business of hers). You can
  take the carters' road instead (`VR.toll` 4 pennies). What her road was for is told when the leg's done.
- **The chest:** at the first stop a man offers 2 crowns for it (`vrBuyer`); every night you can open it
  (`vrPeek`: river stones and a note, "You opened it. I did wonder. T.V."); in an ambush with the chest still
  sealed you can hand it to the bandits instead of fighting.
- **The bribe:** the angriest other house (`vrHunter`) sends a man to the well on the stop before the bribe leg
  (`bribeLegOf`: the leg out of Hollowmere on the four-leg Hollowmere run, the leg home on the Chepstead run) offering `VR.bribe` (3 crowns) to look
  away at the ford. No: that house's bravos (and its hired mage) come for her on that leg (`vrHunters`). Tell
  Thessaly: they come, but one fewer and a level lower, as she was ready. Take it: she's carried off
  (`vrTaken`), you keep the money, she's away from Gilden `VR.backDays` (7) game days, then back at her gate,
  bitter, and only travels again once you pay her price (four times the bribe, 12 crowns: she's proud, and it was a betrayal); her regard starts 2 lower if she ever
  joins. Her road isn't offered on the bribe leg.
- **Her ledger** (`vrGrade`, read out at the Charterhouse): the chest unopened 2 points; her guards' HP kept, 75%+
  2, 40%+ 1; the road's cost (tolls and her detours only: winning a fight never costs you) within `VR.thrift` (6 pennies)
  a leg 2, within twice it 1. Good (5+) or fair (3+) and she joins (`vrJoin`, with the HP and guards she ended
  with; good: regard +2); poor (or the cargo lost, or the chest sold or handed over) and she'll ride again on the
  next charter.

## Thessaly's quest: The Gilded Daughter (designed and built December 2026)

The user asked for her quest to be designed. It joins the four shapes offered above: **1** finds the truth,
**2** brings the Ponder thread in, **3** rebuilds the house, and the house's fate depends on what you did with
the truth. It's written for her as she is: naughty, everything a deal, and she shows a feeling only by
changing the subject. So the quest should catch her out. The truth is not what she has been telling herself
for seven years.

**The truth (the twist, kept from the player until act I's end).** Her father, Severin Vellacourt, was ruined
before the night of the ships. The fleet was mortgaged to Quarrender and the quay pledged to Ashcombe. So he
hired a Varg sea-witch, **Vigdis Tidegrim**, then a Reaver captain and not yet Varenne's, to "lose" his own
fleet on a calm night, and Quarrender's underwriters would pay for it. The crews were to be put off at Gull
Head first, and they were: every ship sank empty. All but one. Gaspard Varenne heard of it from Ashcombe's
clerks, who had seen the policy, and he outbid Severin for Vigdis. She also sank the **Gilded Daughter**, the
flagship (named for Thessaly), lost with all hands, because it carried
the house's charter, the Vellacourt seal and the true accounts. Without the charter there was no house to
claim the insurance, so the three houses split the wreckage between them. They paid the Exchange to cut the
chapter out of the Golden Ledger, so nobody would ask why a house that had sunk its own fleet should be
pitied. Severin died within the year. So every house is guilty, and so is her father. Thessaly was fourteen.

**The crew (the user's call):** they died, but the quest glosses over it. Nobody dwells on it, no scene is built
round it: it's one plain line in Vigdis's mouth and in Mag Thrush's, and that's all.

**Who knows what:**
- Quarrender has the policy, written three weeks before the sinking for twice the fleet's worth.
- Ashcombe has the clerk's report that went to Varenne.
- Varenne has Vigdis's receipt: two payments, Severin's and its own larger one.
- The uncut Golden Ledger survives in one copy, in the Guildhall's archive.
- Mag Thrush, the fishwife, remembers which crews came ashore at Gull Head, and which didn't.

### Act I: The Razored Chapter (the investigation)

**Gated by her growth** (the user's call: not available from the start). Each act waits for a lesson on her
path (`COMP_KITS.thessaly.path`), so the quest comes in the mid game, after she's been fighting beside you:
- **Act I** opens once she has learnt **Siren's Song** (her second lesson, after Timberhide), which she needs
  for the archive; until then she only hints ("When I can make a clerk forget his own name, wizard, we'll
  talk about the Guildhall.").
- **Act II** waits for **Enthral** (her third): Ponder and the Long Quay brawl are wizard trouble, and Enthral is
  her answer to wizards.
- **Act III** (the Exchange) needs nothing more from her, but it needs you **Trusted with two great houses**, so
  two heads will hear you out on the floor.
Joining stays where it is (any house Trusted). Her journal entry once Act I opens: "Find out which house sank
the Vellacourt ships."
1. **The archive.** The Guildhall's clerk won't show the uncut Ledger to anyone. Thessaly sings him to sleep
   (her **Siren's Song** used off the battlefield). The uncut chapter says the fleet was "insured
   beyond its worth", the first crack in her story. She says nothing and changes the subject.
2. **The three counting-rooms** (the Hill's palaces get counting-room rooms: build-order step 5). Each holds
   one paper, and each can be got two ways:
   - **By the door:** Trusted with that house, you're shown in on house business and can lift the paper while
     the clerk's back is turned. Costs nothing, but the house drops a tier if it's found missing after (50%
     unless you got it the other way too).
   - **By night (her way):** a break-in at 2 in the morning. Her Siren's Veil keeps the watch looking past
     you, Brask keeps the door and Oddny the lamp. It's a short room on its own: guards walk set rounds and you
     reach the strongbox past them, with a few dialog choices (sing to a guard, bribe one, knock one down).
     Caught, it's a field fight in the room against the house's guards and its hired mage, the house goes to
     Enemy and its bravos are after you.
   - Any order; all three are needed.
3. **Mag Thrush** (paid in a pint at the Salt Purse, or a shilling) remembers the Gull Head crews: "all of
   them came home but the Daughter's." That sends you to the sea-witch.
4. **Vigdis.** Confronting her at Varenne House or on the Long Quay, she doesn't deny anything ("I was
   paid twice. I sank what I was paid for."). Three ways it can go:
   - **A duel** (`screen:'duel'`, Thessaly watching): won, she adds her own word to the papers.
   - **A deal:** a share of whatever Thessaly gets back, which Thessaly hates and pays.
   - **Through Crake:** the sea-toll's books, if you've run the Narrows for Crake.
5. **The reveal** at Vellacourt's chained gate, at night: you lay out the papers and Thessaly reads her
   father's hand. This is the scene the quest is built for. Her lines stay cold and short until "…Since the
   ships" becomes "…He sank them himself." Your answer moves her regard (comfort her: Wary; tell her it doesn't
   matter, it's leverage: Warm; tell her the truth should come out: no change, but it opens the honest
   ending).

### Act II: The Pocketed Seal (with Ponder)

Even with every paper, there is no house without its charter, and the charter is dead without the seal. The
Daughter went down off the Harbour Light; salvors from Ferryhythe raised her strongbox years ago, and a boy
on the quay "bought" it: he pocketed the seal off the salvors' table while they argued over the strongbox,
and has said ever since that he paid a penny for it (Thessaly's duel taunt, "Thief! Hand back what you
pocketed.", is the truth). The boy was Ponder: a Gilden docker's son, which is why he never goes home and keeps
putting off Finals. (His `metLater` meeting; if you met him at Wrenford he
says "we met at uni".)
1. **Finding him:** he's back in Gilden, asleep in the Salt Purse, hiding from Finals. He wears the seal on a
   string.
2. **He Vanishes** whenever Thessaly comes near (his Vanish, played on the map: he blinks out and reappears
   down the quay), so you have to go without her, or have her wait out of sight.
3. Ways to get it:
   - Talk him into it: he wants nothing but to be left alone and pass Finals. Promise the Library's notes
     (Mr Quill's), or sit his practice paper with him.
   - "Buy" it back (2 crowns, his price for "what I paid and seven years' keep"; Thessaly makes you pay, and
     points out he paid nothing).
   - Fight him: a 1v1 duel; he Vanishes, it's a proper fight.
4. **The seal surfaces:** word gets round within the hour (Mag Thrush, or the Exchange). The three houses each
   send bravos for whoever carries it, and they meet on the Long Quay: a **three-way field battle** (each
   house its own side, and you the fourth). The houses fight each other as readily as you. Thessaly's guards
   earn their pay here.
5. **Optional, the wreck itself:** on Crake's Kittiwake at night out to the Harbour Light (the sailing
   minigame with a new course: a fixed wreck to reach, Varenne's cutter patrolling, fog). The salvors took the
   strongbox but missed the captain's chest, which holds the house's charter itself. Raising it (a ward over
   the diving line while Brask hauls) means Thessaly needn't beg a copy from the Guildhall in act III, which
   would cost her a crown and a week.

### Act III: The Fourth Chair (rebuilding, or not)

With the papers and the seal, Thessaly can claim the house back. What she does with the papers is **the
player's choice**, made at the Gilded Exchange at noon, with all three heads on the floor:

| Ending | What you do | The city | Thessaly | Others |
|---|---|---|---|---|
| **The Gilded Return** (her choice) | blackmail: each house pays quietly to keep its part out of the Exchange | Ashcombe gives back the quay, Quarrender writes off the debts, Varenne gives back the ships' names; every house stays where it is with you, but each is Cold to Thessaly | Devoted at once (+3) | Durin −1 (a debt hidden is a debt unpaid), Sylvara −1, Wil / Nell −2 |
| **The Open Ledger** | lay everything before the Exchange, the father's fraud included | all three houses fall a tier with you and lose a place on the Exchange floor; Vellacourt reopens, but with a name worth nothing, so it starts small | Bitter (−3) for a while, then (after act III's charters) Warm: "You cost me everything. It was mine to lose, apparently." | Wil / Nell +2, Durin +1, Sylvara +1 |
| **The Fourth Chair** | sell the papers to one house for a partnership: Vellacourt under that house's banner | that house Favoured, the other two Enemy | Steady (+1): a good deal, but not hers | as Gilden standing tastes |

**No spiteful ending** (the user's call): an "Ashes" ending, burning the papers in front of her, was offered
and left out. It was harsh for no gain, and the game shouldn't reward malice for its own sake.

**Rebuilding** (the Gilded Return or the Open Ledger): the gate is unchained and **Vellacourt House** is a fourth
palace again, **for good** (the user's call): a fourth great house on Gilden's board, with its own standing
(`quests.gilden.st.vellacourt`, the same tiers) and its own **charters** from the Charterhouse, its bravos,
gifts and ambush sponsors like the other three. It feuds hardest with **Varenne** (who sank the Daughter), both
ways: a Vellacourt job is +2 Vellacourt, −2 Varenne and −1 Ashcombe and Quarrender; a Varenne job also costs
Vellacourt 2; an Ashcombe or Quarrender job costs Vellacourt 1. The old cycle (Ashcombe, Varenne, Quarrender)
stays as it is. Early on, while the house is new, all three great houses are −1 on every Vellacourt run (they
want her back down), so the ambush odds climb fast. Fettle builds the house's first new hull (3 crowns of yours or hers; Thessaly
makes it yours, then pays you back late, with interest she calls "a favour"). At Vellacourt Favoured:
- the banner goes up over the Hill;
- Vellacourt House becomes her home (`HOMES`), with a free bed for you, the sea-view counting-room as a room
  you can walk;
- **Crake** can sail under the gold coin, which makes passage free once the Mainland's built;
- she offers you **a share in the house** (one shilling in twenty of every Vellacourt charter, paid at every
  Salt Purse sleep).

**The guards' back wages** (the comedy's payoff): at the rebuilding, Brask and Oddny line up with seven years
of unpaid wages written on a slate (Brask's in tally marks). Pay them yourself (2 crowns: they bow to you
and their grumbles turn to loyalty, a new set of `GUARD_LINES`; Thessaly −1, "you'll spoil them"), make
Thessaly pay (she does, to the penny, docking a fine "for familiarity": Thessaly +1 for not being made to look
soft; Brask's tally gets a new column), or let it ride (the grumbling goes on for ever, which is the joke).

**Rewards:** the uncut Golden Ledger as a readable book; a **gold-coin staff topper** (the Vellacourt
mark) from Thessaly at the end, whichever ending; money by ending (the Gilded Return the most, 5
crowns paid late in three instalments; the Open Ledger the least, 1 crown and a share); regard as in the table;
a deed for banter (`thessaly_<ending>`); Spellbind, the last lesson on her path, comes cheaper (half the XP)
once the house stands.

**Fights in the quest** (all built kinds):
- a counting-room break-in gone wrong (a field fight in a room);
- Vigdis (a `screen:'duel'` set piece);
- Ponder (a 1v1 duel);
- the Long Quay brawl (a three-way field battle);
- the wreck (sailing, optional);
- Vellacourt charters (the charter ambush machinery, with all three houses sponsoring).

**What it needs that isn't built:**
- counting-room rooms for the three palaces (build-order step 5);
- a short stealth layout for the break-in: guards on fixed rounds in a room, spotted means a fight;
- Ponder on the Gilden map;
- the Siren's Song as a dialog choice outside a fight (`api.compKnows('thessaly','control')`);
- a sailing course with a fixed goal;
- Vellacourt as a fourth house in `HOUSES` for good, with its own charters, the four-house feuds above and
  the ambush maths for three hostile sponsors;
- the Exchange floor as a scene;
- an unchained palace and its rooms;
- art: Severin Vellacourt's portrait in the counting-room, Gaspard Varenne at the Exchange (has art), the
  Guildhall clerk, Ponder's quay look (his roster sprite will do), a gold-coin topper.

**Settled with the user (December 2026):** the twist stands (her father sank his own fleet); the Daughter's
crew died, glossed over; Ponder is a Gilden docker's son who "bought" the seal (pocketed it); no Ashes ending;
a restored Vellacourt is a fourth house for good. Her father is **Severin** Vellacourt (the design said Aldous,
which is one of the hero creator's names, and no story character may share one).

### As built (December 2026)

Code: `js/explore_thessaly.js` (`ThessalyQuest`, loaded after `js/explore_gilden.js`), state in
`quests.gilden.thess` (`act` 0–2, then 4 when it's over; `archive`, `papers` by house (`door` / `night` /
`fight`), `thrush`, `vigdis` (`duel` / `deal` / `crake`), `revealed` (`comfort` / `leverage` / `truth`),
`honest`, `hide`, `seal` (`notes` / `paper` / `buy` / `duel` / `self`), `brawl`, `copy` (`{from}` while
Pollock writes it, then `true`), `ending`, `rebuilt`, `wages`, `share`, `owed`, `vellRuns`). Hooked in by
`js/explore_gilden.js`: `talk` asks `ThessalyQuest.talk(n, api, base)` first (true if it took the
conversation; "Something else" falls back to the usual talk), `allyChoices` (her own choices when you talk to
her in your party, from `talkAlly` in `js/explore.js`), `onMap` and `journal`. `ExploreGilden._core` gives
the quest what it needs from inside Gilden.
- **Gates** as designed: Act I once she knows Siren's Song, Act II once she knows Enthral (both through the
  new **lessons**, `docs/companion-growth-design.md` step 3), Act III once two great houses are Trusted
  (tier 3+). Before each, she has a hint line instead (`allyChoices`).
- **Act I:** the Guildhall's Keeper, **Absalom Fenn** (`gd_clerk`, a painted stand-in), at the Guildhall
  door on Exchange Square while the archive is to do; she sings him to sleep (only with her in your party).
  Each house's paper by the door (its head offers "Ask to see the counting-room" while it trusts you; 50% the
  house drops a tier) or by night from her choices ("Break into …"): the clock goes to 2 a.m. (a quest night),
  then three beats of choices, each with a chance of raising the house (`RISK`: her song 4%, a bribe 15%,
  knocking the watchman down 30%, …). Caught: the house goes Enemy and you fight its guards and hired mage on
  the street (win and the paper's yours anyway). **Simplified:** the break-in is a dialog, not a stealth
  room, and the counting-rooms aren't walkable rooms yet. Mag Thrush for a shilling or a pint; Vigdis by a
  `screen:'duel'` duel, a deal (Thessaly −1) or Crake's books (once you've run the Narrows for Crake). The
  Varenne paper names only Gaspard (the smaller payer's name is blotted), so the twist waits for the reveal:
  her choice in Gilden after dark (21:00–05:00), and your answer: comfort −1, leverage +2, the truth 0 and
  opens the Open Ledger.
- **Act II:** Ponder (`gd_ponder`, his roster sprite) on a coil of rope by the Salt Purse. With Thessaly in
  your party he Vanishes to the Long Quay; "Keep out of sight" makes her hide (`hide`) and he'll talk. The
  seal for Mr Quill's notes (only once you've graduated), sitting his practice paper (3 hours), 2 crowns, or a
  duel. Playing as Ponder, it's round your own neck. Then **the Long Quay brawl**: a three-way field battle
  (each house's two bravos are a side of their own: `storyField` now takes a foe's `team`, and places each
  extra side apart); lost, they come again after `CHARTER.bravoMs`. Pollock writes a fair copy of the charter
  for a crown in 7 game days. **Not built:** the wreck (optional in the design; the copy is the only way).
- **Act III:** her choice in Gilden: the Exchange at noon (11:00–14:00, or wait till noon). Endings as the
  table: the Gilded Return (Thessaly +3, 5 crowns in three daily instalments), the Open Ledger (only after
  "the truth should come out"; Thessaly −3, all three houses −3, a crown and the share, and after two
  Vellacourt runs she comes round to Warm), the Fourth Chair (Thessaly +1, the house you sell to Favoured, the
  other two Enemy, 2 crowns; the gate stays chained). Others' regard moves through the deeds
  `thessaly_<return|ledger|chair>` (`TASTES` in `js/companion_talk.js`, lines in `DEEDS`; only companions in
  your party hear it). Her own regard moves by `api.regardBy`, which never takes her to walking out. Every
  ending pays companions 150 XP; the uncut Ledger's chapter is shown at the end.
- **Vellacourt as the fourth house** (`HOUSES.vellacourt`, in `HKEYS` only once `rebuilt`, `syncHouses`):
  standing starts at 3 (Trusted), its own charters and cargo, bravos and hired mage like the others; the feuds
  in `feudLoss` (a Vellacourt run: Varenne −2, the others −1, and a point more each for her first 3 runs; a
  Varenne run costs Vellacourt 2, the others 1); at Favoured the banner goes up and she offers the share (a
  shilling in twenty of every Vellacourt run, paid as the run ends, `afterVellRun`). **Back wages** at the
  rebuilding: pay them yourself (2 crowns, Thessaly −1, their grumbles turn loyal, `GUARD_PAID`), make her
  pay (+1, `GUARD_FINED`), or let it ride.
- **Not built:** the gold-coin topper (no art yet), the uncut Ledger as a book you keep, the unchained palace,
  Vellacourt House as her home with a free bed and a walkable counting-room, Crake sailing under the gold coin.

## Running the Narrows (the sailing minigame)

**Captain Nan Crake** of the *Kittiwake* stands on the Long Quay by Fettle's Yard. Fettle built her ship, so
she belongs to no house, and she won't pay the Varg sea-toll (a tenth of every hold that passes the Teeth,
unless it flies Varenne's anchor: Varenne pays the Varg off each spring and bills everyone else). She runs it:
you sail her ship west from Gilden down the Narrows, past the Varg picket at the Teeth, to a Halemouth
lugger waiting off Gull Head, and you're on deck as her wizard. The user asked for it to be a playable
minigame (November 2026), and gave two more sailing games for later (below).

**How it plays** (`js/sailing.js`, `css/sailing.css`; ⛵ Run the Narrows in the title screen's Test menu
too, which sails as Nerissa):
- A top-down sea with the ships drawn upright, from the user's art (`sprites/ships/`, cut by
  `python3 tools/cut_ships.py [--preview out.png]`: five views a ship, the merchantman and a Varg raider,
  with background and sail holes cleared, quantised to 256 colours; mirroring gives eight headings,
  `viewFor`; `ships.json` holds each view's size and waterline). A ship crossfades between views as it
  turns, bobs and rolls, draws its hull below the waterline faint, leaves a wake and a shadow.
- Steer with ◀ ▶ / A D / the arrows, or hold a finger on the sea; sails on a three-notch slider
  (`#sl-sail-sl`: drag the thumb, or tap the track or a notch's name; the user found the old − / + buttons
  too hard to press; it lets go of focus after each change so the arrow keys still steer) or W / S (reefed /
  half / full: faster, but turns wider; `SAILS`). Speed comes from the wind (`POLAR`: almost nothing within 40° of
  it, in irons; best across it); the wind wanders about 75° either side of a north-easterly and gusts
  (`windNow`). A rose shows it, with your point of sail and knots.
- The course (`buildCourse`, a new seed each run): coasts from sums of sines, pinching to the Narrows proper
  at the Teeth (a rock field), scattered rocks, islets, sandbars, eight drifting fog banks. A safe lane
  wanders down the channel and no rock is put in it, so every run can be won. Rocks and the coast hole the
  hull by impact speed (`ROCK_HIT`); shallow water (pale, off the coasts, round rocks, sandbars) slows you
  and scrapes the hull at speed. Hull 0: foundered.
- **The Varg** (`RAIDER`, `placeRaiders`, `raiderStep`): three raiders on the first run (two across the
  Teeth, one off Gull Head), a fourth lurking behind an islet from the second run, a fifth from the third,
  and stronger crews after that (Crake's `won` count). A raider patrols until it sees you (720 px, 240 in a
  fog bank), then chases, leading its aim; it gives up after 5 s out of sight or 4200 px from its post.
  The Varg **row**, so they never stall into the wind (a floor of 95 px/s in a chase), but a reach outruns
  them. Alongside (125 px) for 2.2 s, they grapple and board: **Repel boarders** is a real battle
  (`startExploreBattle`, the forest's `varg` / `varg_alpha` fighters, 2–3 by level; your Explore HP, wounds
  kept) and a win sends that raider off for good; **Let her pay the toll** ends the run unpaid.
- **Deck magic** (1 / 2 / 3, `SPELLS`, cooldowns): Fill the Sails (6 s, never in irons, ×1.35), Strike the
  Rigging (a bolt in your element's colour at the nearest raider within 700: it crawls for 8 s and lets go
  its hooks), Sea-Mist (a fog bank round you for 22 s). A made wizard needs Damage for the strike and
  Protection for the mist; too tired, no magic.
- **Pay** (`PAY`): 25 gold, +15 the first time, +10 for a hull at 75%+, +10 for never being boarded; every
  run that gets through costs a point with Varenne (the toll is their bargain). Six hours pass. Foundering
  costs a quarter of your HP. Saved in `quests.gilden.narrows` (`runs`, `won`, `lost`, `met`); the journal
  says how many runs.
- Music: Gilden's theme under sail, the battle theme while a raider chases.
- Explore side: `folkApi.sail(o)` → `openSailing` in `js/explore.js` (steps aside like the Moriquende).
- Tested (Playwright, page.route, no server): an autopilot that follows the safe lane wins every course in
  about 95 s with the hull untouched; with the raiders in and no dodging or magic it's boarded in about 4
  runs in 10. From Gilden: talk to Crake, sail, paid 60 on a clean first run, Varenne −1.

**Stand-in art:** Crake is painted from a hero figure (`gd_crake`); a boarding that falls back to the
battle screen is fought on the user's ship's-deck painting (`backgrounds/deck.jpg`, `arena_deck`). The Varg bow and
stern views show one mast where the side view has three; the user will judge whether that needs redoing.

**Later sailing games (the user's ideas):**
- **A Varg pirate game in the Reaver Isles:** you sail the raider, hunting merchantmen (the other side of
  this one).
- **A trade game at the freeports** (designed since: `docs/freeports-design.md`, the Counting House): carry cargo between ports, buying low and selling high, with the same
  sailing.
- (A broadside sea battle, manoeuvring for the wind and casting through the spell wheel, was offered too.)
- Ships sailing about Gilden's harbour on the map itself (the same art) is still to do.

## Build order

1. **Built:** the map, the world map (Gilden, Chepstead, the Narrows), the houses and their people, standing,
   charters with sponsored ambushes, the bravos, gifts, the passage offices (prices only), Thessaly's opening.
2. **Built:** Thessaly's quest ("Thessaly's quest: The Gilded Daughter", its As built).
3. More jobs from the houses inside the city (guard a ship's unloading on the quay, collect a debt for
   Quarrender, a night watch at Ashcombe's warehouse, find out who's selling quintessence on the side), each
   moving standing; sabotage jobs (burn a rival's cargo) that move it a lot more.
4. Caravans that end elsewhere (a one-way run to Hollowmere; Master Orme posting runs south from Hollowmere)
   and Harrowgate on the world map.
5. Rooms of their own: the Charterhouse, the Salt Purse, the Exchange floor, the four palaces' counting-rooms
   (where Thessaly's clues are).
6. Passage working, once the Mainland (or the Reaver Isles) has a first map.
7. Art (below) and a Gilden theme (the Corvanthe theme's tools, `tools/music/`).

## Art wanted (`docs/art-prompts.md`, "Placeholders")

Every stand-in here is registered in `js/placeholders.js` with the exact path its real art goes to: drop the
file there and the game uses it (pieces: cut the sheet and re-run `node tools/build_maps.js gilden`).
`node tools/placeholders.js todo` lists what's left.

A Gilden battle backdrop (the city fights on Hollowmere's), a moored gnome airship (the mast has nothing on
it), a merchant palace and a warehouse (a townhouse, the hall and a damaged house stand in), market stalls,
a gnome (a dwarf figure drawn small stands in for the Sky Office clerk), and Thessaly's two bodyguards
(halberdiers).

## As built

**The houses** (December 2026): who lives behind the doors, and their stories, is in `docs/houses-design.md`,
"As built: Gilden".

- Code: `js/explore_gilden.js` (`ExploreGilden`: `HOUSES`, `TIERS`, `CHARTER`, `PEOPLE`, `offers`,
  `runLeg`, `ambushFor`, `finishCharter`, `onMap`, `journal`), hooked into `js/explore_folk.js` like
  Elfhome (a shared dispatcher, `Elf()`, now asks both), `prep` and `onMap` from `enterMap` in `js/explore.js`.
  State in `quests.gilden` (`st`, `done`, `lost`, `sponsors`, `offers`, `run`, `bravoAt`, `metThess`).
  A run in progress survives a reload: arriving in Gilden with `run` set offers "On the road" again.
- `battle()` in `js/explore.js` takes an `arena` (charters fight on `road`).
- A map NPC may carry `scale` (the gnome clerk: 0.6), read by `drawNpc` after `FOLK[role].scale`.
- `REST.gilden.saltpurse` (sleep to full at the Salt Purse); fights in Gilden use the user's painting of the
  Long Quay at dusk (`backgrounds/gilden.jpg`, `ARENA_MAPS.gilden`); the loading screen shows `tabletop` or `duel`.
- **The user's art for the city** (sheet 29, `tileset29_source.png` → `ruins29`; sizes in `KIND_SCALE`, footprints
  and night lights in `js/explore_pieces.js`): the merchant **palace** for Ashcombe (`palace_sand`), Varenne
  (`palace`, white marble) and Quarrender (`palace_rose`; recolours in the cutter's `RECOLOUR`), while
  Vellacourt keeps its fallen stand-in; the **airship** moored at its own lattice mast on the Skyport (it
  replaces the empty `spireTower`); three **warehouses** on the quay; and House Varenne's galleon, the
  **Silver Anchor** (`galleon`), at a new deep-water stage of flagstones off the third pier (rows 46–47; no
  rowboats there). Palaces and warehouses have doors (rich houses and workshops inside, `typeFor`).
- **Ships at rest** (sheet 31, `ruins31`: one ship drawn from five sides, `shipBow`, `shipFront`, `shipBack`,
  `shipStern`, `shipSide`; the user's five pictures are in `sprites/ruins/ships_source/`, laid out on one sheet
  by `python3 tools/cut_ruins_tileset.py --ships`; each hull is cut at its waterline (`WATERLINE`, darkened
  where it meets the water) and the background specks in the rigging knocked out (`DECK`, `unspeck`)). The map
  is 55 rows now, five more of open harbour: the Narrows Maid (bow-on) and the Saltwife (stern-on) moor
  between the piers, the Gull's Purse, a Brassmouth trader and the Fourth Coin ride at anchor beyond them
  (lore for each in `LORE`).
- **No Corvanthe art** (the user's rule): Gilden uses only the first town sheets (1–5) and its own (29–36); the
  generator throws if a piece from another sheet is placed. The Corvanthe props went (banners on posts, the Drift's
  kites and wind rod, the drowned figurehead, the well, bench and cats, urns, notice boards); lamp posts, wagons,
  carts and sacks come from sheets 1–2; the Charterhouse and the Narrows Office have their own art now (sheet 35,
  below). More broadly, nothing borrowed that doesn't suit a
  rich port (`UNFIT` in the generator): Hollowmere's ivy tavern, the rubble garden walls and the gallows-like
  milestone went too.
- **Third pass, sheet 35** (`ruins35`, December 2026, the user's): the Salt Purse (`saltPurse`, scale 0.38, a door
  into a tavern room through `doorBase`), the Charterhouse (`charterhouse`, 0.48, in the Caravanserai) and the
  Narrows Office (`narrowsOffice`, 0.4, Varenne's shipping office by the quay), sized so their doors match the
  merchant houses'.
- **Sheet 36, the props** (`ruins36`, December 2026, the user's; sizes in `KIND_SCALE`): railings along Hill Street
  before each palace, open at the drive (now lined up with the palace doors) with the house's banners either side;
  Vellacourt's gate shut (`railGate`) with its bare pole beside it; the Charter Board by Pollock in the Caravanserai,
  and two ore wagons for the plain carts; the well in Exchange Square; two wind kites and the wind gauge on the
  Skyport; the strongbox (`quintBox`) and its halberd stand on the Long Quay; the sailings slate outside the Narrows
  Office; the figurehead on the mole. Lore for each in `LORE`. The cutter's `SOLID` keeps the near-black sides of the
  strongbox and the wagon from being cleared with the background.
- **Second pass** (sheets 32–34, `ruins32`–`ruins34`, the user's art for the prompts in `docs/art-prompts-archive.md`,
  "Gilden, second pass"): the harbour (lighters in the three houses' colours instead of the Sunken Harbour's mossy
  boats, piles and bollards on the piers, treadwheel cranes at their roots, anchors, capstans, net racks,
  house-marked crates, fish crates and herring barrels on the quay; the Fish Market's fish and eel stalls; Fettle's
  hull on the slip with timber and tar), the civic buildings (the gilt-domed Exchange, the Guildhall, the Customs
  House, the Ore Gate at the top of the Caravanserai, the Sky Office by the airship, the Old Man of the Narrows,
  the Harbour Light on the mole, and Vellacourt House shut up and chained, `palaceShut`) and Gilden's own
  stepped-gable merchant houses on every street (`SETS`: `gdHouse1`–`5` fronts, `gdBack`, `gdSide` drawn at 0.48
  so they don't stack into towers along the lanes) with two counting-houses on Counting-house Row. Doors: the
  houses, counting-houses (rich), the Exchange, Customs House and Guildhall (study). The purple stand-in tower by
  the docks went. Atlases may now be wider than 1024 px when a piece is (`pack`; `palaceShut` is 1144).
- **Market stalls** (sheet 30, `ruins30`: `stallCloth`, `stallLamps`, `stallBakery`, `stallTools`,
  `stallCharms`): cloth, charms and pies in Exchange Square, a chandler's on the quay by the Narrows Office, a
  tinker's in the Caravanserai. Hollowmere's plaza has the charms, pies (Bessie's) and tools (Torvi's).
- Tests: Playwright, serving the repo's files through `page.route` (no web server), `Explore.open({random:true})`,
  `Explore.enterMap('gilden','north')`, `Explore._talk({role})`, and a forced battle result
  (`showMultiEnd('A')`, then `#btn-continue`): a quiet Chepstead run paid 46 gold and moved standing
  +2 / −2 / −1; an ambush with Varenne at −7 brought a Varenne hireling and two bandits, and the purse named
  Varenne; Ashcombe at −8 sent its bravos on arrival.
- Fixed on the way: the world map threw on its first look when nothing was inked yet (`drawFog`'s cache key
  started as `''`, which an empty hole list also gives).
