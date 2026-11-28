# The Ossuary Crusade? — design

Nothing is built yet; this is the plan. Names with a "?" are placeholders. The user's answers go under
"Decided" as they come in.

A squad-tactics minigame in the catacombs of the Gravemarches: five knights of the Lumen Hierarchy in
warded plate, carrying staves that fire arcane bolts, push down narrow tunnels of bone while ghosts
pour out of the dark at them. The feel comes from the old corridor-squad video games the user loved
(a handful of slow, heavy, deadly soldiers; a swarm of fast things that kill in close; a scanner of
unknown contacts; a pause to think that runs out), but **the names, the art, the setting and the
details are our own**: no borrowed unit names, terms or looks.

## The pitch in one line

Lead a five-knight lance of the Hierarchy down into the catacombs under Barrowcourt, hold the
corridors with arcane fire, and lay the restless dead before they reach you, because up close a ghost
goes through plate like it isn't there.

## What makes it fun (the pillars)

1. **Corridors are everything.** One tile wide, long sightlines, blind corners, doors. Where you stand
   and which way you face decides who lives.
2. **Slow and strong against fast and fragile.** A knight drops a ghost with one good bolt at range.
   A ghost that reaches a knight usually kills him. Every fight is about the gap between them.
3. **You never know quite what's coming.** The Reliquary shows cold spots, not ghosts: one cold spot
   might be one shade or three. You find out when your light falls on it.
4. **Time to think, but not enough.** Real time with a pause you pay for (the Stillness). Spend it
   well and the squad moves like one man; waste it and you're fighting at full speed.
5. **Losing a knight hurts.** Each has a name, a rank and a record that carries through the
   campaign.

## Where it sits in the world

- **The two countries** (`docs/world-design.md`, "The Mainland"): **the Gravemarches?** (necromancer-
  lords like Daveron, the dead work the fields; the capital **Barrowcourt?** on the Mourne?) and, to
  their east beyond Velumbra, **the Lumen Hierarchy?** (a theocracy that worships magic; its priests
  are mages; the holy city **Lumen?**). The road from Lumen west through Velumbra to Barrowcourt is
  already on the sketch.
- **The ghosts** are **the Unquiet?**: souls the necromancers can't bind. The lords of the Gravemarches
  raise bodies, not spirits; a soul that slips its body wanders. Since the Unweaving, spill has seeped
  down into the old catacombs the way it woke the stonewakes under the Anvilfells, and the Unquiet
  there have thickened into something that hunts.
- **Why crusaders are allowed in** (recommended; see Open questions): the **Truce of the Tombs?**. The
  Hierarchy teaches that a mage's magic returns to the Font when they die; a ghost is a soul stuck on
  the way, an abomination to them. The necromancer-lords despise the priests but can't touch spirits,
  and the Unquiet are coming up into their fields. So the Lord of Barrowcourt lets one Order in, under
  his banner and for a fee, to lay what his own servants can't. Neither side trusts the other, which
  gives the campaign its politics.
- **The Order:** the **Votaries of the Font?**, knights who are also ordained mages. Their **reliquary
  plate?** is armour warded by prayer: heavy, slow to turn, proof against bone and blade, not against
  a ghost's touch. Their staves are focus and weapon in one and shoot **arcane** bolts.
- **The element match is already in the engine:** Arcane and Dark are opposites (`ELEMENTS`,
  `opposedElem`). The Unquiet are **Dark**, so arcane does ×1.5 to them and they shrug off other Dark
  (`ECHO_RULES` already work this way for Echoes). That's why the Hierarchy sends arcane knights and
  not anybody else.
- **How you get there in Explore:** much later, once the Mainland exists. Until then it's a 🧪 Test
  menu entry like the Delve and the Moriquende (`Catacomb.open()`, its own save). See Open questions
  for who you play.

## The map

- **Top-down grid**, drawn in canvas until tile art arrives (like the Delve). Tiles: corridor floor,
  junction, room floor, solid rock, **ossuary wall** (bone niches; see the Unquiet's Seep), door
  (open / shut / **sealed**), rubble (blocks a knight, not a ghost), stairs between levels, **grave
  shafts** (where the Unquiet rise; the map's spawn points, some known, some hidden), shrines and
  objectives.
- **Mostly one-tile corridors** with rooms and crossings, a mission a map of about 30 × 30 tiles. Hand
  built per mission (they're puzzles), not generated; a later skirmish mode can generate them.
- **Light and sight:** each knight's staff lights a cone ahead of him (about 8 tiles down a corridor,
  narrow, blocked by walls and shut doors). Ghosts are only drawn where light falls or where they're
  touching a knight. The rest is dark.
- **The Reliquary** (the Preceptor's): a reliquary of a saint's bones that feels the dead. Every cold
  spot within its range shows on the map as a pale pulse, unknown until lit: a cold spot is 1–3
  Unquiet (more on harder missions). When light falls on it, it turns into what it really is, which is
  sometimes nothing (a **false chill**: spill drifting).

## Time and orders: the Stillness

Real time, like the Delve, with a pause.

- The knights act on orders: **Move to**, **Turn**, **Hold Vigil** (watch a direction: fire at the
  first thing that moves into the cone, with a penalty), **Fire**, **Open / Shut / Seal door**, and
  their special orders. With no orders a knight keeps facing the way he was and fires at what he sees
  head-on.
- **The Stillness?** is a bar of prayer time. Tap ⏸ (or Space) to stop the world and give orders to
  everyone at once, with a planned path and a facing for each. While stopped the bar drains; it refills
  slowly while time runs, and fully at the end of a mission phase. Run it dry and you can't stop again
  until it refills a third. This is the game's heartbeat: it's what keeps a squad of five playable on
  a phone, and what makes a bad situation feel like your fault.
- **Speed:** a knight walks a tile in about 1 s and turns 90° in about 0.6 s (heavy plate). A shade
  covers a tile in 0.3 s. A knight who has to turn to face a ghost is already in trouble.
- **One knight at a time is fine too:** tap a knight, drag a path, set his facing on release. Pause is
  for when it matters.

## The knights

Five in a lance. Each has HP (plate is about two ghost touches), a facing, a staff and a rank.

| Role | Staff | Special |
|---|---|---|
| **Preceptor?** (leader) | arcane bolts | carries the Reliquary; once a mission, **Rally**: the whole lance's Stillness bar refills |
| **Votary?** ×3 | arcane bolts | none; the backbone |
| **Censer-bearer?** | a censer on a chain, not a staff | **Holy Fire**: fills a 3-tile stretch of corridor (or a 3×3 room patch) with burning incense for 6 s; any ghost in it or passing through takes heavy Fire damage. Limited charges (6 a mission), refilled at shrines |
| **Confessor?** (optional sixth, your wizard or a roster mage) | the plain wheel's spells, through the duel engine's numbers | Wards a knight, Seals a door at range, Dispels a Wail, a Dark strike's opposite. See "The Confessor" |

**The staff:** each shot is a burst of arcane orbs (the existing `arcaneOrb` look). Range is the light
cone. A shot kills a shade on a good roll, a revenant only with several.
- **Bearing down:** firing again at the same tile, without moving or turning, gets more accurate each
  time (the squad's reason to hold still and the ghosts' reason to rush).
- **The staff gutters?:** sustained fire can overload the staff's charge. A guttered staff won't fire
  until it's **rekindled**: a two-glyph tap from Arcane's set (`Ω ∞ Ψ θ`) in the Arcana alphabet, with
  time still running (the Inferno minigame's keyboard, cut down to a quick in-battle strip). Miss and
  you try again. It's short and it's tense, and it ties the squad game to the rest of the game's
  casting.
- **Melee:** if a ghost touches a knight, they grapple: a roll of the ghost's Chill against the knight's
  staff Guard (the Actions' Guard, a parry). Most knights lose most of these; the Preceptor and a few
  veterans are better at it. Facing matters: a ghost from behind or the side gets a big bonus.

## The Unquiet

Fast, silent, and only dangerous up close. They come up the grave shafts in waves set by the mission,
and hunt the nearest knight they can reach without being seen if they can.

| Kind | HP / speed | What it does |
|---|---|---|
| **Shade?** | 1 bolt / very fast | the swarm; touches to kill |
| **Wailer?** | 1–2 bolts / fast | stops out of reach and **Wails**: knights in its sight are **shaken** (turn and fire slower for 4 s) and the Stillness bar loses a chunk. A Confessor's Dispel stops it |
| **Revenant?** | 4–5 bolts / slower | a knight's ghost in rusted ghost-plate; kills in melee, smashes rubble and doors |
| **Grave-lord?** (a mission's boss) | many / slow | an old necromancer who bound himself in death; calls shades up any shaft and walks through ossuary walls |

**The ghostly part** (what makes them more than claws in a corridor):
- **Seep?:** the Unquiet pass through **ossuary walls** (bone niches) and rubble, slowly (2 s a tile), but
  never through solid rock or a sealed door. So a map has walls you can trust and walls you can't,
  shown plainly; holding a corridor means knowing which side the ossuary is on.
- **Fade:** an Unquiet out of the light for a few seconds can drop back to a cold spot on the Reliquary
  and move unseen.
- **Not in the light:** a ghost won't willingly step into a lit cone it can see the end of; it goes round.
  Knights back to back with their cones covering a crossing are a fortress, which is the point.
- **Sealing:** a knight (or the Confessor at range) can **seal** a door: the existing Seal Ward idea
  and its gold glyph ring (`drawWardSeal`). A sealed door holds the Unquiet for good unless a revenant
  or the grave-lord breaks it. Seals cost a resource (the lance's **wax?**, 3 a mission), so you can't
  seal everything.

## The Confessor

The slot for a wizard, so this joins the rest of the game:
- Your Explore hero or a roster wizard (see Open questions) walks with the lance in robes, not plate:
  faster, more fragile, and with real spells: the wheel's categories and rings, costed in mana that
  refills slowly, from what that wizard knows (`known`, as Explore's battles do). In practice: **Ward** a
  knight (soaks a ghost's touch), **Seal** a door from range, **Dispel** a Wail or a fade (the ghost
  shows), **Strike** at range in an element (Arcane does ×1.5 to the Unquiet; anything else does less).
- No minigame for the Confessor's casts in real time (too much at once): their cost and ring are the
  choice. The rekindle strip is the only glyph tapping in a mission.

## Missions (a campaign of eight)

Each map is hand built and scored: knights lost, time, Stillness left, side objectives. A knight who
falls is gone for the rest of the campaign; replacements are green.

1. **The Bone Gate?** (tutorial): reach a shrine down one long corridor. Shades only. Teaches Vigil and
   bearing down.
2. **Consecrate the Crossing:** hold a four-way junction for 3 minutes while shades come up shafts on
   three sides. Teaches facing and back to back.
3. **The Lamplit Way:** escort a lamplighter (a living servant of the Lord of Barrowcourt) to light six
   braziers; each lit one lights its room for good. Wailers appear.
4. **The Sealed Ossuary:** seal four doors to close off a wing, with only three seals. Find the fourth
   way: collapse a passage with Holy Fire on a cracked roof, or hold it.
5. **Reliquary Lost:** a lance went missing. Find its Preceptor's reliquary; until you do, your own
   Reliquary is jammed (no cold spots on the map).
6. **The Revenant Knights:** the missing lance, risen. Revenants in corridors full of ossuary walls.
7. **Down the Mourne Stair:** two levels; the second is flooded (slow knights, ghosts unaffected).
8. **The Grave-lord:** lay the old necromancer in his tomb. The Lord of Barrowcourt's own dead are
   down there too, and they're not neutral if the Truce has gone sour (see Open questions).

Later: a **skirmish** mode with generated maps (rooms and corridors from a seed, like the city maps),
and a "last stand" endless mode scored by minutes survived.

## Tie-ins with what exists

- **Elements:** Arcane bolts against Dark ghosts at ×1.5 (`ECHO_RULES`); Holy Fire is Fire.
- **Seals:** the Seal Ward's look on doors (`drawWardSeal`).
- **Arcana alphabet:** the rekindle strip uses Arcane's four glyphs and their glow colours.
- **Explore:** HP and gold carried in and out like the Moriquende and the Delve (`hp` / `setHp`); the
  Confessor's mana from the hero's `known` magic; the result as a quest.
- **VFX:** arcane orbs (`spawnArcaneVolley` looks), Dark rituals on the ghosts' deaths
  (`spawnDarkRitual`'s embers), ward unravel when a Wailer's Wail is dispelled.

## Build order

1. **Engine and one map** (`js/catacomb_engine.js`, pure, runs in Node; every number at the top;
   `js/catacomb.js` screen, `css/catacomb.css`; 🧪 Test → ⚰ Ossuary Crusade). Knights, facing, light
   cones, Move / Turn / Vigil / Fire, shades, the Reliquary's cold spots, the Stillness. Mission 1 and
   2. Canvas drawing.
2. **Doors, seals, Seep, the Censer, Wailers, revenants**; missions 3–6.
3. **The staff guttering and rekindle strip.**
4. **`node tools/catacomb_sim.js`**: a scripted squad (a simple hold-the-corridor bot) plays each
   mission many times. Targets: a careless bot loses missions 2+ most of the time, a careful bot wins
   about 60–70% with knights lost. Re-run after every number change.
5. **Campaign** (knights' names and records, replacements, save in `localStorage`); missions 7–8, the
   grave-lord.
6. **The Confessor** and the Explore hook.
7. Art and music swapped in as they arrive.

## Art needed (top-down, for later)

- Tiles: catacomb floor, ossuary wall (bone niches, skulls), solid rock wall, door shut / open / sealed,
  rubble, grave shaft, shrine, brazier lit / unlit, stairs, flooded floor.
- Knights top-down in five facings (or one we rotate), in white-and-blue reliquary plate with a staff;
  the Censer-bearer; the Preceptor with the reliquary on his back.
- The Unquiet top-down: shade, wailer, revenant, grave-lord; translucent, pale green-white or violet.
- Battle sprites (front-on, for a later fought-out duel or portraits): a Votary, a revenant.
- A portrait per knight for the squad bar (a few base faces, helmets on).
- Loading painting: a lance in a bone corridor, staff light ahead.

## Music and sound

- A crypt loop from the music tools (`tools/music/`, FluidR3): low choir and organ pedal, a slow pulse,
  for exploring; a tense layer that comes in when cold spots close (like the battle theme's Stalk).
- Sounds from `tools/sfx/` numpy synthesis like the forest's: plate footsteps, the staff's arcane hiss,
  a door seal's chime, a shade's breathy rush, the Wail, the Reliquary's pulse (faster as cold spots
  close).

## Open questions (with recommendations)

1. **Real time with a pause, or turn-based?** Recommended: real time with the Stillness, which is
   closest to the old video game and works on a phone. Turn-based with action points is the other
   choice and much easier to balance.
2. **Who do you play?** Recommended: you're the Confessor, a foreign mage the Order hires because the
   Truce lets in only so many knights; the knights are NPCs you command. Alternatives: no wizard at
   all (only knights), or Mary the Devoted as the Order's own priest-mage.
3. **Why are they there?** Recommended: the Truce of the Tombs (above). Alternative: a raid the
   Gravemarches don't allow, so the necromancers' skeletons fight you too.
4. **First-person views?** The old game had a view through each soldier's eyes. Recommended: no, a
   top-down map only; perhaps later a small "through his visor" inset for the selected knight.
5. **Names:** the Ossuary Crusade, the Unquiet, the Votaries of the Font, reliquary plate, the
   Stillness, the Reliquary, Seep, the Truce of the Tombs: all placeholders.
6. **Where in Explore:** a Hierarchy questline once the Mainland exists, or reached earlier (a
   recruiter in Gilden?).
