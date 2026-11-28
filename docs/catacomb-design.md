# The Ossuary Crusade? — design

Nothing is built yet; this is the plan. Names with a "?" are placeholders. The user's answers go under
"Decided" as they come in.

A squad-tactics minigame in the catacombs of the Gravemarches: five knights of the Lumen Hierarchy in
warded plate, carrying staves that fire arcane bolts, push down narrow tunnels of bone while ghosts
pour out of the dark at them. The feel comes from the old corridor-squad video games the user loved
(a handful of slow, heavy, deadly soldiers; a swarm of fast things that kill in close; a scanner of
unknown contacts; a pause to think that runs out), but **the names, the art, the setting and the
details are our own**: no borrowed unit names, terms or looks.

## Decided (November 2026)

- **Real time with a pause** (the Stillness), not turn-based.
- **A lance of five, and you're the fifth.** You play your own wizard, in reliquary plate like everyone
  else, with **Mary the Devoted** on the team. No one walks in robes: all five are slow, heavy and
  armoured. (The old game's squads were five as well.)
- **No truce: they teleport in uninvited.** The Hierarchy decided the catacombs had to be cleansed,
  didn't ask the Gravemarches, and sent the lance in by teleport. Any necromancer who gets in the way
  is put down too. So there are two foes down there: the Unquiet and the necromancers' dead (see "The
  Gravemarches' answer").
- **Trial a first-person view through a knight's visor** early; fall back to top-down only if it plays
  badly (see "The visor view").
- **The Order of the Shooting Star**, and Mary is one of its knights.
- **The armour is huge and bulky**, a walking fortress of plate; the wizards wear it too (see "The
  armour on the sprites").
- **Daveron isn't in this one**: the user has other plans for him. The necromancers down here are
  others of his kind, none of the roster.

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
  lords, the dead work the fields; the capital **Barrowcourt?** on the Mourne?) and, to
  their east beyond Velumbra, **the Lumen Hierarchy?** (a theocracy that worships magic; its priests
  are mages; the holy city **Lumen?**). The road from Lumen west through Velumbra to Barrowcourt is
  already on the sketch.
- **The ghosts** are **the Unquiet?**: souls the necromancers can't bind. The lords of the Gravemarches
  raise bodies, not spirits; a soul that slips its body wanders. Since the Unweaving, spill has seeped
  down into the old catacombs the way it woke the stonewakes under the Anvilfells, and the Unquiet
  there have thickened into something that hunts.
- **Why the crusaders go in** (decided: uninvited): the Hierarchy teaches that a mage's magic returns
  to the Font when they die; a ghost is a soul stuck on the way, an abomination to them, and a country
  that raises its dead is little better. When the Unquiet began coming up out of the catacombs, Lumen
  didn't write to Barrowcourt: it opened a **Translation?** (the Hierarchy's teleport, a circle of
  arcane glyphs that folds a lance from a chapel in Lumen to a marked point below ground) and sent the
  Star-Knights in. It's the sort of thing they do. The necromancer-lords take it as an invasion, which it
  is.
- **Getting in and out:** each mission starts at a **landing** (the lance arrives in a flash of blue
  glyphs, sometimes not quite together: a knight can land a few tiles off, or facing the wrong way)
  and ends at an **anchor** the lance must reach or hold for the Translation home. A knight who can't
  reach the anchor in time is left behind (lost).
- **The Order:** **the Order of the Shooting Star** (the user's name), knights who are also ordained mages; Mary the
  Devoted is one of them. Their badge is the eight-pointed star (✸, the Arcana alphabet's Octagram).
  Their **reliquary plate?** is armour warded by prayer: huge and bulky, a walking shrine of plate
  half again as wide as the wizard inside it, slow to turn, proof against bone and blade, not against
  a ghost's touch. Their staves are focus and weapon in one and shoot **arcane** bolts that streak like
  falling stars (the Order's name).
- **The element match is already in the engine:** Arcane and Dark are opposites (`ELEMENTS`,
  `opposedElem`). The Unquiet are **Dark**, so arcane does ×1.5 to them and they shrug off other Dark
  (`ECHO_RULES` already work this way for Echoes). That's why the Hierarchy sends arcane knights and
  not anybody else.
- **How you get there in Explore:** much later, once the Mainland exists (see Open questions for how
  your wizard comes to wear the Order's plate). Until then it's a 🧪 Test menu entry like the Delve and
  the Moriquende (`Catacomb.open()`, its own save, your wizard picked on the setup screen).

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

Five in a lance, all in reliquary plate, all equally slow. Each has HP (plate is about two ghost
touches), a facing, a staff and a rank.

| Who | Staff | Special |
|---|---|---|
| **You** (your wizard, as the Order's **Confessor?**) | arcane bolts | your own spells as well, from what your wizard knows. See "The Confessor" |
| **Mary the Devoted** (the **Preceptor?**, the lance's leader) | arcane bolts | carries the Reliquary; once a mission, **Rally**: the Stillness bar refills; her **Radiant** (a burst of light that lights the whole room for a few seconds and makes every ghost in it show) |
| **Star-Knight?** ×2 | arcane bolts | none; the backbone |
| **Censer-bearer?** | a censer on a chain, not a staff | **Holy Fire**: fills a 3-tile stretch of corridor (or a 3×3 room patch) with burning incense for 6 s; any ghost in it or passing through takes heavy Fire damage. Limited charges (6 a mission), refilled at shrines |

Mary is a roster wizard, so she can't die for good: if she falls she's carried back by the
Translation, wounded, and sits out the next mission (the lance gets a green Preceptor). The Star-Knights
and the Censer-bearer are the Order's own, named, and stay dead.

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

## The armour on the sprites

Every knight is a wizard in the Order's plate, and the player should still see whose face is in it.
Two ways, and the first is worth trying first:
- **Plate over the wizard (recommended):** one big armour sprite per pose, drawn over the wizard's own
  battle sprite or Explore figure, with an open-faced helm or no helm, so the wizard's painted head
  shows through. The armour is a separate layer cut to a **head window** (a mask, like the hero
  figures' `head` / `face` boxes in `sprites/hero/figures.json`): the wizard is drawn first, the armour
  on top, and everything of the wizard outside the window is hidden. The armour's trim takes the
  wizard's trim colour and its glow the element's (as the hero's robes are recoloured), so your knight
  is yours. Works for Mary, your made wizard, and any stand-in knight painted from the hero figures.
  The armour is drawn bigger than the wizard (about 1.4× as wide, a little taller), to look the part.
- **Head cut out:** crop each wizard's head from their sprite (the face boxes already exist for every
  hero figure and roster portrait) and set it on a whole armoured body. Simpler to draw, but the head
  sits on someone else's neck and may not match the lighting.
- Top-down on the map, only the plate shows (a helmet or a head seen from above); the wizard's face is
  on the squad bar and in the visor panels.
- Art: the armour front-on (a battle-sprite still like the others, facing right, feet on the bottom
  edge, with the helm open and the head area left empty or flat green so the window can be cut), a
  Censer-bearer variant, and top-down knights.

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
- **Sealing:** a knight (or you, at range) can **seal** a door: the existing Seal Ward idea
  and its gold glyph ring (`drawWardSeal`). A sealed door holds the Unquiet for good unless a revenant
  or the grave-lord breaks it. Seals cost a resource (the lance's **wax?**, 3 a mission), so you can't
  seal everything.

## The Confessor (you)

Your wizard is the lance's fifth man, in the same plate, as slow as the rest and with the same staff.
What sets you apart is your own magic: the wheel's categories and rings, costed in mana that refills
slowly, from what your wizard knows (`known`, as Explore's battles do). In practice: **Ward** a knight
(soaks a ghost's touch), **Seal** a door from range, **Dispel** a Wail, a fade (the ghost shows) or a
necromancer's binding, **Strike** at range in an element (Arcane does ×1.5 to the Unquiet; Earth or
Fire does well against bone).
- No minigame for your casts in real time (too much at once): their cost and ring are the choice. The
  rekindle strip is the only glyph tapping in a mission.
- You are the one piece the whole campaign can't lose: if you fall, the mission fails and the lance is
  pulled out.

## The Gravemarches' answer (necromancers)

Because the lance came uninvited, the catacombs' owners fight back. They're a second foe with a
different shape from the Unquiet:
- **The bound dead:** skeletons and graveguard (the engine's skeletons and graveguard, their sprites and
  numbers' shape). Slow, solid, physical: they can't pass ossuary walls, plate soaks their blows well,
  a Guard blocks them, and Holy Fire barely slows them. Arcane does them only normal damage. They
  come in files down corridors and mostly clog them, which is what makes them dangerous when the
  Unquiet come in behind.
- **Necromancers:** wizards with the plain wheel and Dark curses, who stay back, raise more dead from
  the niches and try to **bind** a shade (it fights for them for a while). Killing one breaks every
  binding and drops their raised dead. Some missions name one to take out.
- **Ghosts hate them too:** the Unquiet are souls that slipped the necromancers' bonds, so an unbound
  ghost attacks the bound dead and the living necromancer on sight. Three sides in a corridor:
  sometimes the right move is to seal a door and let them have each other.
- **The Alarm?:** the longer the lance stays and the louder it is (Holy Fire, a broken seal, a dead
  necromancer), the higher the Gravemarches' alarm; each step sends more dead down from the surface
  stairs. A reason not to linger.


## Missions (a campaign of eight)

Each map is hand built and scored: knights lost, time, Stillness left, side objectives. A knight who
falls is gone for the rest of the campaign; replacements are green.

1. **The Bone Gate?** (tutorial): reach a shrine down one long corridor. Shades only. Teaches Vigil and
   bearing down.
2. **Consecrate the Crossing:** hold a four-way junction for 3 minutes while shades come up shafts on
   three sides. Teaches facing and back to back.
3. **The Lamplit Way:** light six old braziers of the Hierarchy's (they were here first, centuries
   ago); each lit one lights its room for good. Wailers appear, and the first bound dead.
4. **The Sealed Ossuary:** seal four doors to close off a wing, with only three seals. Find the fourth
   way: collapse a passage with Holy Fire on a cracked roof, or hold it.
5. **Reliquary Lost:** a lance went missing. Find its Preceptor's reliquary; until you do, your own
   Reliquary is jammed (no cold spots on the map).
6. **The Revenant Knights:** the missing lance, risen. Revenants in corridors full of ossuary walls.
7. **Down the Mourne Stair:** two levels; the second is flooded (slow knights, ghosts unaffected).
8. **The Grave-lord:** lay the old necromancer in his tomb, with the Lord of Barrowcourt's own
   necromancers coming down to stop you and the Unquiet hunting everyone.

Between them, missions where the necromancers are the target: **Unbinding** (kill the necromancer who
has bound a pack of shades before he leads them up into a village) and **Burn the Charnel House** (Holy
Fire the raising-pits while the Alarm climbs).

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

## The visor view (to trial)

The old game's look: you see the corridor through the selected knight's eyes, with the other four
in small panels and the map one tap away.
- **How:** a grid raycaster on the canvas (the map is already a grid of one-tile corridors, the ideal
  case): walls, floor and ceiling textured, doors and seals drawn on the walls, ghosts and the dead
  as billboarded sprites (front-on, which suits the game's existing sprite style: battle sprites are
  already front-on stills). The staff's light cone becomes literal: the view is dark beyond its reach.
  Arcane bolts fly down the corridor as the existing orbs.
- **Layout:** big view of the selected knight; four small views of the others (cheap, low-resolution
  casts) along the bottom; the map and the Reliquary's cold spots as a corner inset. Orders are still
  given on the map (pause, tap, drag); the visor is for watching and firing.
- **On a phone:** one view at a time, swipe between knights, the map a tap away. Five live raycasts at
  once may be too much for older phones; the small panels can update a few times a second.
- **The test:** build it in step 1 alongside the top-down map, on mission 1's map. Play it; if it's
  confusing (losing track of where everyone is) or too slow, the game goes top-down and the visor stays
  as an optional "watch" inset at most.
- **Art it needs if it stays:** wall, floor and ceiling textures (ossuary niches, plain stone, doors),
  and front-on sprites of the Unquiet and the dead in a few angles. Placeholder: flat-shaded walls and
  the Echo sprites (`sprites/echoes/dark_*.png`) for ghosts.

## Build order

1. **Engine and one map** (`js/catacomb_engine.js`, pure, runs in Node; every number at the top;
   `js/catacomb.js` screen, `css/catacomb.css`; 🧪 Test → ⚰ Ossuary Crusade). Knights, facing, light
   cones, Move / Turn / Vigil / Fire, shades, the Reliquary's cold spots, the Stillness, the landing and
   the anchor. Mission 1 and 2. Canvas drawing, top-down **and the visor trial** (decide which stays).
2. **Doors, seals, Seep, the Censer, Wailers, revenants**; missions 3–6.
3. **The Gravemarches' answer:** bound dead, necromancers, binding, the Alarm; the necromancer missions.
4. **The staff guttering and rekindle strip.**
5. **`node tools/catacomb_sim.js`**: a scripted squad (a simple hold-the-corridor bot) plays each
   mission many times. Targets: a careless bot loses missions 2+ most of the time, a careful bot wins
   about 60–70% with knights lost. Re-run after every number change.
6. **Campaign** (knights' names and records, replacements, save in `localStorage`); missions 7–8, the
   grave-lord.
7. **Your spells** (the Confessor's) and the Explore hook. (In steps 1–6 you play as a plain Star-Knight.)
8. Art and music swapped in as they arrive.

## Art needed (top-down, for later)

- Tiles: catacomb floor, ossuary wall (bone niches, skulls), solid rock wall, door shut / open / sealed,
  rubble, grave shaft, shrine, brazier lit / unlit, stairs, flooded floor.
- Knights top-down in five facings (or one we rotate), in white-and-blue reliquary plate with a staff;
  the Censer-bearer; Mary in plate with the reliquary on her back; your wizard's plate (one suit,
  recoloured by your robe and trim colours, so you can tell yourself apart).
- The bound dead and necromancers top-down (the dead can borrow the skeleton sprites front-on for the
  visor).
- The Unquiet top-down: shade, wailer, revenant, grave-lord; translucent, pale green-white or violet.
- Battle sprites (front-on, for a later fought-out duel or portraits): a Star-Knight, a revenant.
- A portrait per knight for the squad bar (a few base faces, helmets on).
- Loading painting: a lance in a bone corridor, staff light ahead.

## Music and sound

- A crypt loop from the music tools (`tools/music/`, FluidR3): low choir and organ pedal, a slow pulse,
  for exploring; a tense layer that comes in when cold spots close (like the battle theme's Stalk).
- Sounds from `tools/sfx/` numpy synthesis like the forest's: plate footsteps, the staff's arcane hiss,
  a door seal's chime, a shade's breathy rush, the Wail, the Reliquary's pulse (faster as cold spots
  close).

## Open questions (with recommendations)

1. **Does Mary go with you, or do you go alone as the lance's sergeant?** (The user isn't sure yet.)
   - *Mary leads, you're the fifth:* the start of the campaign as written; she's the story's voice and
     the squad's best fighter, and you learn the Order's ways under her.
   - *You lead alone:* you are the squad's sergeant, giving the orders as the one in command; the
     knights are the Order's, and it's your call who dies. Stronger as a game (the player is the
     commander anyway) and it keeps Mary free for her own story.
   - Recommended: both, in order: Mary leads the first missions and you learn from her, then she's
     called away (or wounded holding a door so the lance gets out) and you take the lance as sergeant
     for the rest, with her Reliquary. The handover is a strong mid-campaign beat.
2. **How does your wizard come to wear the Order's plate?** Recommended: Mary recruits you. The
   Order reveres any mage, and a lance of five needs a fifth after a knight is lost; she's met you
   before (in Explore) and vouches for you. You're ordained a lay Confessor for the crusade.
3. **Names:** the Ossuary Crusade, the Unquiet, Star-Knights, reliquary plate, the Stillness, the
   Reliquary, Seep, the Translation, the Alarm: all placeholders. The Order of the Shooting Star is the
   user's.
4. **Where in Explore:** a Hierarchy questline once the Mainland exists, or reached earlier (Mary
   finds you in Gilden?).
