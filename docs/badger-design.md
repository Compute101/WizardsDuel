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

## Still to decide

- How a calmed badger shows it (it lies down, eats from your hand?), and what calming earns (the Badgermaster's
  trust, a cub of your own, a badger to ride).
- How breeding plays on the map: what you do at the pens, how long a cub takes to grow, what rearing asks of you.
- Does a badger's favourite element come from its coat (gold ones like Arcane?) or is it its own, so each badger
  has to be learned?
- The wild Spine King Badger as a boss: the same calming, harder, or a true fight?
- The giant mole: ridden by the deep dwarves, or a beast they set loose? Blind, digging up under you?

## Art

Briefed in `docs/art-prompts.md` 1g (King Badgers by pattern, the saddle frame, a cub; wild Spine badgers; the deep
dwarves' giant moles). Redrawn, not the old pixel art.
