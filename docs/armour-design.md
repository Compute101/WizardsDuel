# Armour and weapons

The user's idea (December 2026): fighters wear different armour, each taking a set amount off every physical blow.
Agreed in the same conversation: it's always on; it can break, by its quality, and a smith mends it; Steelhide stacks
with it; a Grapple ignores it (but not Steelhide); nobody casts in it but very special wizards or in very special armour
(nobody and nothing yet); leather is what rogues will wear for abilities still to be defined; maces and war-hammers are
unwieldy, so they sometimes miss.

## The rules

| Armour | Off every blow |
|---|---|
| Leather | 1 |
| Mail | 2 |
| Brigandine | 3 |
| Half plate | 4 |
| Plate | 5 |

- At least 1 always gets through.
- It stops blows only. **Magic ignores it**, and so do a **Grapple** and what's already in the wound (bleeding, poison).
- **Steelhide** (or any skin) soaks what the armour lets through, so the hide lasts longer.
- **It can break**: each blow it takes has a chance to, by quality: shoddy 2%, common 1%, fine 0.5%, masterwork 0.25%. Broken
  armour does nothing for the rest of the fight, and afterwards till it's mended.
- **Nobody casts in armour**: a wizard in it has Attack, Guard and Grapple only, unless `castsInArmour` (the wizard) or
  `caster` (the suit) says otherwise.
- **Weapons** pierce instead of hitting harder: `pierce` goes through that much armour. Maces, war-hammers and mattocks
  pierce 3 but are `unwieldy`: 33% of Attacks swing wide. Bodkin arrows pierce 2, crossbow bolts 3. Swords and axes 0.

A hammer is hit and miss (the user's rule): great when it connects, harder to connect with. Against a sword, both at
Attack 6:

| Armour | Sword | Hammer, when it lands | Hammer, average a swing |
|---|---|---|---|
| None | 6 | 6 | 4.0 |
| Leather | 5 | 6 | 4.0 |
| Mail | 4 | 6 | 4.0 |
| Brigandine | 3 | 6 | 4.0 |
| Half plate | 2 | 5 | 3.4 |
| Plate | 1 | 4 | 2.7 |

It was 15% at first, which put a hammer level with a sword on leather. Not piercing leather was turned down: a mace ruins
leather if it connects.

## How long a suit lasts

The user's target: 4–5 fights before anyone in the party needs a smith. The first break chances (four times these) gave
that to a lone hireling only. Counted on the battlescape (`node tools/qa/armour_wear.js`, six fights a case):

| Your side | Blows on armour a fight | Fights till the first suit breaks: at first | Now |
|---|---|---|---|
| One hired soldier, against a crew of 3 | 6 | 4.5 | 16 |
| Three hired blades, against a crew of 5 | 20 | 1.8 | 5.4 |
| Four conscripts, Over the Top | 17 | 2.1 | 6.6 |
| Four conscripts, the Bone Redoubt | 31 | 1.4 | 3.8 |

## Why these numbers

- The first idea was 2 / 4 / 6 / 8 / 10, but fighters hit for 4–8, so brigandine and up stopped nearly everything: two
  soldiers in plate finished only about 30% of their fights. Halved, two soldiers in mail take about 11 rounds (7 bare).
- Weapons that hit harder were tried: +2 Attack on every fighter took wizards from 6.2 Survival waves to 2.9, since
  wizards wear no armour. Piercing does nothing to them.
- Halberdiers, spearmen and archers can't be grappled, so plate would leave them with no counter. **Nobody with Long Reach
  or At Range wears more than mail.**
- Fighters know about it: an Attack that armour would mostly stop becomes a Grapple 60% of the time (`grappleArmour`).

## As built

- `js/game.js`, "ARMOUR": `ARMOUR`, `ARMOUR_QUALITY`, `armourTakes` (in `elemIncoming`, before `soakSkin`), `swingsWide`,
  `addStartingArmour` (a `gear` effect, so no dispel strips it). Who wears what: `armour: {kind, quality}`, `phys.pierce`
  and `phys.unwieldy` in `fighters.json`. HP wasn't changed.
- **Mending (Explore):** `armourBroken` on a party entry, saved. **Every town has a smith** (the user's) who mends it
  (`api.mendChoices`, the table below): leather 6d, mail 1s 6d, brigandine 2s 6d, half plate 4s, plate 6s. The
  satchel's Party tab shows it.

  | Town | Smith | Where |
  |---|---|---|
  | Wrenford | Hannah Nayle | Nayle's Smithy by the East Road, next to the stables (`smithy` in `js/wrenford_houses.js`; the guides point to it) |
  | Hollowmere | Torvi Anvilson | outside his smithy, north of the plaza; after dark at the traders' lodging |
  | Gilden | Lambert Ferrow | Ferrow's Smithy, by the Ore Gate (`smithy` in `js/gilden_houses.js`) |
  | Eynham, the Last Lantern, Copperhythe, Chepstead | Nat Colliver, Meg Blacklock, Enid Tarn, Rufus Tyre | the forge on the road (`way_smith`, `INNS` in `js/explore_road.js`) |
  | Anvilmoot | Airkead Innal | the Gate Smithy |
  | Brassmouth | Jutta Eisen | the smithy on Drill Street, by the gate (`INN.smith` in `js/explore_dominion.js`) |
  | every village on the Mainland | made up from its name | the smithy (`way_smith`, `js/explore_villages.js`) |
  | Elfhome | Kennan Saer | the guild's workshop |
  | Stonedeep | the hold's smith | a button on the world map's panel; the walkable Delve's smith and runesmith too |
  | The Red Wallow | Gruxx'tann | beside the stalls (`xg_smith` in `js/explore_pit.js`) |

  Corvanthe has none, as it sells no healing either. A new town needs a smith; `node tools/qa/armour.js` checks each.
- **The Front Lines:** the camp's armourer mends one suit between skirmishes (`MENDS`), and you choose whose. Your own
  companions' armour is mended with their wounds.
- **Out of armour** (`bare` on a foe): fist fights, Bulldog Hobbes's spar and a little explorer's fights.
- **Balance** (`node tools/armour_sim.js`, armoured against bare): Survival 6.2 waves before and after; companions and the
  Moriquende's led fights about unchanged. Among fighters: a knight against two archers 0% → 56%, against two soldiers
  21% → 30%.
- Checks: `node tools/armour_sim.js` (the rules, and matchups), `node tools/qa/armour.js` (breaking, mending, the camp).

## Not built

- Armour for Thessaly's guards and other minions (they're bodies, not fighters of their own).
- Buying, finding or changing armour; quality shows only in the name.
- Rogues, and what leather lets them do.
- The Ossuary Crusade's knights, who cast in plate "warded by prayer": its own game with its own rules, but they would be
  the first `caster` armour.
- Tabletop and Winks: separate games, without it.
