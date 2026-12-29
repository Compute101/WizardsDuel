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
- **It can break**: each blow it takes has a chance to, by quality: shoddy 8%, common 4%, fine 2%, masterwork 1%. Broken
  armour does nothing for the rest of the fight, and afterwards till it's mended.
- **Nobody casts in armour**: a wizard in it has Attack, Guard and Grapple only, unless `castsInArmour` (the wizard) or
  `caster` (the suit) says otherwise.
- **Weapons** pierce instead of hitting harder: `pierce` goes through that much armour. Maces, war-hammers and mattocks
  pierce 2 but are `unwieldy`: 33% of Attacks swing wide. Bodkin arrows pierce 2, crossbow bolts 3. Swords and axes 0.

A hammer is hit and miss (the user's rule): great when it connects, harder to connect with. Against a sword, both at
Attack 6:

| Armour | Sword | Hammer, when it lands | Hammer, average a swing |
|---|---|---|---|
| None | 6 | 6 | 4.0 |
| Leather | 5 | 6 | 4.0 |
| Mail | 4 | 6 | 4.0 |
| Brigandine | 3 | 5 | 3.4 |
| Half plate | 2 | 4 | 2.7 |
| Plate | 1 | 3 | 2.0 |

It was 15% at first, which put a hammer level with a sword on leather. Not piercing leather was turned down: a mace ruins
leather if it connects.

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
- **Mending (Explore):** `armourBroken` on a party entry, saved. Torvi (Hollowmere) and Airkead Innal (Anvilmoot) mend it
  (`smith: true` in `FOLK`, `api.mendChoices`): leather 6d, mail 1s 6d, brigandine 2s 6d, half plate 4s, plate 6s. The
  satchel's Party tab shows it.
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
