# The Ossuary Crusade? — design

Build step 1 is built (see "As built" at the end), with stand-in art drawn on the canvas; the rest is the
plan. Names with a "?" are placeholders. The user's answers go under "Decided" as they come in.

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
- **Top-down only.** A first-person visor view was planned as a trial, then dropped by the user: it
  doesn't fit this game. Everything is played on the top-down map (see "The view").
- **The Order of the Shooting Star**, and Mary is one of its knights.
- **The armour is huge and bulky**, a walking fortress of plate; the wizards wear it too (see "The
  armour on the sprites").
- **Mary leads, then hands over:** she commands the lance for the first missions while you learn the
  Order's ways; at the end of mission 4 she's wounded holding a door so the rest of the lance gets out,
  and from mission 5 you lead as the lance's **sergeant**, carrying her Reliquary. The handover is the
  campaign's mid-point beat; Mary is free for her own story after it.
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

Mary leads missions 1–4 (then you take over; see Decided). She's a roster wizard, so she can't die for
good: if she falls before then she's carried back by the Translation, wounded, and sits out the next
mission (you lead that one early). From mission 5 the lance is you, two Star-Knights, the
Censer-bearer and a new knight in Mary's place; the Reliquary and Rally are yours. The Star-Knights
and the Censer-bearer are the Order's own, named, and stay dead.

**The staff:** each shot is a burst of arcane orbs (the existing `arcaneOrb` look). Range is the light
cone. A shot kills a shade on a good roll, a revenant only with several.
- **Bearing down:** each shot fired without moving or turning is more accurate than the last (the
  squad's reason to hold still and the ghosts' reason to rush). As built it counts shots since the knight
  last moved or turned, not shots at one tile: shades move a tile every third of a second, so "the same
  tile" never came up.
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
  on the squad bar.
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
  **Used rarely (the user's call, December 2026):** the original's walls were solid and its genestealers
  kept to corridors and doors, so ossuary is a twist for a few later missions only (the Revenant Knights, a
  Grave-lord's), always drawn plainly and named in the briefing. Missions 1 and 2 have none.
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


## Missions (a campaign of twelve)

Each map is hand built and scored: knights lost, time, Stillness left, side objectives. A knight who
falls is gone for the rest of the campaign; replacements are green.

**Why not the board game's own missions** (the user asked, December 2026, whether these could be a
reskin of the old corridor-squad board game's missions): its missions and maps are that game's own
levels, so the campaign doesn't copy them, renamed or not. It uses the same *kinds* of objective that
make the genre tense (get through, hold for a time, burn a room, carry something out, rescue, a last
stand, kill a leader), in maps and a story of the Gravemarches' own.

### The kinds of mission

| Kind | Win | What makes it tense |
|---|---|---|
| **Reach** | a knight stands on the shrine | moving means leaving passages unwatched |
| **Hold** | survive a timer on the anchor | more doorways than staves |
| **Burn** | Holy Fire a room (the Censer must get there alive) | one knight carries the whole mission |
| **Carry** | bring a thing back to the landing | the carrier can't fire, so others guard them |
| **Rescue** | reach the living, bring them out | the rescued walk slowly and can't fight |
| **Ward** | seal or light several places, any order | the lance splits up, or goes round slowly |
| **Hunt** | lay one named foe | it moves, and it has a pack round it |
| **Stand** | the last N knights, as long as you can | scored by minutes, no win |

Every mission uses one kind (at most two), so it's clear what wins.

### The campaign

**Act I: Mary's lance (missions 1–4).** Mary leads; you're the fifth knight.

1. **The Bone Gate?** (Reach, tutorial; built). One long corridor to a shrine, side passages, shades
   only. Teaches Vigil and bearing down.
2. **Consecrate the Crossing** (Hold; built). A 5×5 room with eight doorways, held 3 minutes while
   shades come up nine shafts. More doors than staves: the Reliquary tells you which door to face.
3. **The Lamplit Way** (Ward; built, without the bound dead, who wait for build step 3). Light six old braziers of the Hierarchy's (they were here first,
   centuries ago), in any order; each lit one lights its room for good and no shade rises within
   it. Wailers first appear, and the first bound dead. *New:* lit rooms as safe ground; a choice of
   route.
4. **The Sealed Ossuary** (Ward + Hold; built). Seal four doors to close off a wing, with only three seals.
   Find the fourth way: collapse a passage with Holy Fire on a cracked roof, or hold it. The first
   ossuary walls (two short runs, drawn plainly and named in the briefing). **The handover:** as the
   Translation opens, Mary holds the last door alone so the lance gets out; she comes home wounded and
   is sent back to Lumen, and gives you the lance and her Reliquary. From here you're the sergeant.

**Act II: your lance (missions 5–8).** You lead, choose who goes where, and the Gravemarches answer.

5. **Bells for the Living** (Rescue; built). Villagers who hid in the catacomb from the Lord of Barrowcourt's
   levy are trapped in a chapel crypt. Reach them; lead four of them back to the landing (they walk at
   half pace, panic and run if a shade gets close, and can't be Stilled). *New:* escorting.
6. **Reliquary Lost** (Carry). A lance went missing. Find its Preceptor's reliquary; until you do, your
   own Reliquary is jammed (no cold spots on the map), so the way in is played blind and the way out
   with the full picture. The carrier can't fire.
7. **Burn the Charnel House** (Burn). The necromancers' raising-pits. Get the Censer-bearer to the pits
   and Holy Fire all three while the Alarm climbs (every shot fired raises it; at full, the bound
   dead come). *New:* the Alarm, so a quiet approach pays.
8. **Unbinding** (Hunt). A necromancer has bound a pack of shades and is leading them up toward a
   village. Catch him in the tunnels before he reaches the stair out (he moves, retreats behind his
   pack and sets shades on the knights he can see). *New:* a moving target and a clock that is his
   walk, not a timer.

**Act III: the deep (missions 9–12).**

9. **The Revenant Knights** (Reach). The missing lance, risen: Revenants in plate who soak bolts and
   come on through the ossuary walls that line this level (the one mission built around them, named
   in the briefing). Lay their Preceptor at the far end so they rest.
10. **Down the Mourne Stair** (Reach then Hold). Two levels. On the first, reach the stair; on the
    second, flooded, hold the stair's foot while the Translation is anchored below (knights wade at
    half pace, ghosts don't).
11. **The Last Vigil** (Stand). The Translation fails and the lance is cut off; it holds a chapel
    until Lumen can find them again. However many knights are left from the campaign come; scored by
    minutes, the campaign goes on whatever the score, but the knights you lose here are lost.
12. **The Grave-lord** (Hunt + Burn). Lay the old necromancer in his tomb, with the Lord of
    Barrowcourt's own necromancers coming down to stop you and the Unquiet hunting everyone. Three
    sides in one map: the necromancers fight the Unquiet too.

### Between missions

- **The roll of the lance:** who's alive, their wounds, a green replacement for each knight lost.
- **Choosing who goes:** from mission 5 you pick which knight carries the Censer, the Reliquary and
  the heavy stave (once each exists).
- **Replays:** any won mission can be played again for a better score, nothing lost.

### Later

A **skirmish** mode with generated maps (rooms and corridors from a seed, like the city maps), one of
the mission kinds above at random, and **Last Vigil** as an endless mode on its own.

### Sim targets (every mission)

The careless bot loses most missions from 2 on; the careful bot wins about 60–70% (Bone Gate is meant
to be easy). Each new kind gets a bot rule in `tools/catacomb_sim.js` (the carrier guarded, villagers
kept behind the lance, the Censer kept in the middle).

## Tie-ins with what exists

- **Elements:** Arcane bolts against Dark ghosts at ×1.5 (`ECHO_RULES`); Holy Fire is Fire.
- **Seals:** the Seal Ward's look on doors (`drawWardSeal`).
- **Arcana alphabet:** the rekindle strip uses Arcane's four glyphs and their glow colours.
- **Explore:** HP and gold carried in and out like the Moriquende and the Delve (`hp` / `setHp`); the
  Confessor's mana from the hero's `known` magic; the result as a quest.
- **VFX:** arcane orbs (`spawnArcaneVolley` looks), Dark rituals on the ghosts' deaths
  (`spawnDarkRitual`'s embers), ward unravel when a Wailer's Wail is dispelled.

## The view (top-down)

The whole game is played on one top-down map of the level; there's no first-person view.
- **The map:** the catacomb drawn from above, dark except where the knights' staff light falls (each
  knight's cone drawn as a soft wedge of blue-white light down the corridor), lit braziers and Holy
  Fire. Ghosts show only in the light; elsewhere the Reliquary's cold spots pulse.
- **The camera** follows the selected knight and can be dragged or pinched out to the whole level;
  tapping a knight on the squad bar jumps to him. Facing is shown by the knight's sprite and his cone.
- **The squad bar** along the bottom (or the side, on a wide screen): each knight's armoured portrait
  (the plate-over-sprite figure from "The armour on the sprites", cropped to head and shoulders), HP,
  his order, whether his staff has guttered, and a flash when something touches him. This is where the
  wizards' faces show; on the map they're helmets and plate seen from above.
- **Close-ups without leaving the map:** a knight's death, a grave-lord rising or Mary's handover can
  play as a short framed moment over the map (the front-on armoured figure, a line of text), not a
  change of view.

## Build order

1. **Engine and one map** (`js/catacomb_engine.js`, pure, runs in Node; every number at the top;
   `js/catacomb.js` screen, `css/catacomb.css`; 🧪 Test → ⚰ Ossuary Crusade). Knights, facing, light
   cones, Move / Turn / Vigil / Fire, shades, the Reliquary's cold spots, the Stillness, the landing and
   the anchor. Mission 1 and 2. Canvas drawing, top-down.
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
- The bound dead and necromancers top-down.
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

1. **How does your wizard come to wear the Order's plate?** Recommended: Mary recruits you. The
   Order reveres any mage, and a lance of five needs a fifth after a knight is lost; she's met you
   before (in Explore) and vouches for you. You're ordained a lay Confessor for the crusade.
2. **Names:** the Ossuary Crusade, the Unquiet, Star-Knights, reliquary plate, the Stillness, the
   Reliquary, Seep, the Translation, the Alarm: all placeholders. The Order of the Shooting Star is the
   user's.
3. **Where in Explore:** a Hierarchy questline once the Mainland exists, or reached earlier (Mary
   finds you in Gilden?).

## As built (December 2026)

Build step 1, playable from 🧪 Test → ⚰ Ossuary Crusade (`Catacomb.open()`), with placeholders for all
its art (the user's call: "make it with placeholders for the time being").
- **Engine** `js/catacomb_engine.js` (`CatacombEngine`, pure, runs in Node, every number in `N` at the
  top): a tile grid from strings (`#` rock, `B` ossuary, `.` floor, `S` grave shaft, `L` landing, `A`
  anchor, `X` shrine); five knights (`LANCE`: you as Confessor, Mary as Preceptor, Brother Cuthwin and
  Sister Ysmay as Star-Knights, Brother Halloran the Censer-bearer); four facings, a 90° turn
  `TURN` 0.6 s, a tile `WALK` 1 s, turn before stepping; orders through `order(S, id, {type})`: `move`
  (with an optional `face` on arrival), `face`, `faceAt`, `vigil`, `stop`, `holyfire`, `radiant`,
  `rally`. Light cones (`coneOf`: `LIGHT` 8 tiles, ±`CONE` 42°, walls stop them; the censer only glows
  round him) feed `S.lit`. Knights fire on their own at the nearest ghost ahead in their light
  (`fight`): reaction `REACT` 0.45 s (`VIGIL_REACT` 0.12 on Vigil), `HIT` 0.5 a shot, +`BEAR` 0.07 a
  shot without moving or turning (bearing down, up to 0.8), − range, − walking, − Vigil; no shooting
  through a brother (`clearOfKnights`) or at the glow beside him (`ahead`). Plate takes 2 touches (Mary 3);
  a ghost at a knight rolls every `MELEE_GAP` 0.9 s by where it is (`MELEE`: front 35% touch / 45% laid,
  side 60 / 15, back 80 / 5; Mary +14 points of Guard). Knights path round each other and squeeze past a
  brother standing still.
- **The Unquiet:** shades only so far. They rise up the shafts as **cold spots** (`spawn`, a group of
  1–3 or a false chill) that creep toward the lance unseen and turn real when light (or a knight) touches
  them (`reveal`); a shade out of the light `FADE` 4 s fades back to a cold spot. They hunt along a
  shared path field (`buildField`, Dijkstra from the knights) that costs lit tiles and Holy Fire extra,
  so they go round the light when they can, and **seep** through ossuary walls at `SEEP_STEP` 2 s a tile.
  The **Reliquary** shows every cold spot on the map (`RELIQUARY` 99, `coldSpots`), none if she's down: like
  the old game's scanner blips, so you can see which passage they're coming down. (It was 12 tiles, and on the
  Bone Gate ghosts reached the lance from shafts beyond it with no warning; the user found they seemed to come
  from anywhere.) Neither mission has ossuary any more (they seeped out of the wall beside the march): the
  Unquiet come up the shafts and down the passages. The Crossing was redrawn for it: the hallowed floor is a
  5 × 5 room with **eight doorways** (two a side, nine shafts), more doors than staves, so you turn knights
  to the door the cold is heading for; with four corridors and no ossuary the careful bot won 99–100%
  whatever the spawn rate. Sim, 100 games: Bone Gate careless 69%, careful 97%; Crossing careless 0%, careful 69% (1.4 knights lost in a win).
- **The Stillness:** `STILL_MAX` 100, drains `STILL_DRAIN` 7 a second while stopped (`pauseTick`),
  refills 1.25 a second while time runs; run dry and you can't stop until it's back to 33 (`canPause`).
- **Specials:** Holy Fire (`holyFire`: 6 charges, a tile within 4 that he can see plus its neighbours,
  burns 6 s, lays a ghost in it with 80% a second, reveals cold spots, lights the dark); Mary's Radiant
  (once: lights everything within 6 for 5 s) and Rally (once: the Stillness full).
- **Missions 1 and 2** (`MISSIONS`, hand-built maps): **The Bone Gate** (reach the shrine; the
  Translation opens `TRANSLATE` 15 s later and takes home only the knights on the gold floor) and
  **Consecrate the Crossing** (a knight in the crossing for 3 minutes, spawns quickening toward the end,
  then 5 s to get in). The landing sometimes sets a knight down a few tiles off, facing anywhere. You
  falling fails the mission; a knight left off the anchor is lost. Score: time, knights lost, ghosts laid,
  Stillness left.
- **Screen** `js/catacomb.js` + `css/catacomb.css`: setup (your wizard from the roster but Mary and
  Daveron, the mission, best scores; `localStorage` `wd-catacomb`), Mary's briefing, then the map on a
  canvas: the map drawn once per mission (`buildMapCanvas`), darkness where no staff shines, the cones as
  soft light, cold spots pulsing, ghosts only where lit or touching a knight, knights as plate from above
  (trim: yours in your wizard's colour, Mary gold with the Reliquary on her back, the Censer bronze with
  his censer swinging), bolts like falling stars, violet embers where a ghost is laid, the Translation's
  glyph ring. Tap a knight (or 1–5) to select, tap floor to walk, tap a ghost to face it, the arrow pad
  or arrow keys to face, 👁 Vigil (V), ✋ Halt, 🔥 Holy Fire (H, then tap), ✸ Radiant, 🙏 Rally; ⏸ or
  Space for the Stillness; drag to pan, pinch or wheel to zoom; the camera follows the selected knight.
  The squad bar shows each knight's face in a steel helm frame (the stand-in for the armoured portrait),
  HP and what he's doing; a knight falling is a framed close-up over the map. No music yet (the title
  theme fades out, `titleMusic`).
- **Sim** `node tools/catacomb_sim.js [games] [careless,careful]`: last run below, under the Lamplit Way.
- **Art:** every piece is a stand-in, registered in `js/placeholders.js` (ids `cc_*`) and prompted in
  `docs/art-prompts.md`, section 3 (also an Artifact page with copy buttons, "Ossuary Crusade art").
  Figures come on flat green or black into `sprites/catacomb/source/`; the cutter that makes
  `sprites/catacomb/<name>.png` is written when the first arrive.

### Mission 3, the Lamplit Way (build step 2 begun, December 2026)
- **The map** (31 × 23): six halls of the old Hierarchy in a ring round a central landing (north, the four
  corners, the centre), joined by a corridor round the ring and a spine through the middle; four shafts at
  the ends of short side passages and four inside halls (corners away from the brazier). A first draft of
  37 × 24 with a 33-tile gallery strung the lance out and the careful bot never won; the ring keeps each
  leg to 6–10 tiles.
- **Braziers** (tile `O`: solid stone, light passes over it; `S.braziers`, each with the tiles it lights,
  `BRAZIER_R` 3.6 with a clear line): a knight standing still beside an unlit one with nothing ahead of him
  to shoot kindles it (`kindleStep`; `KINDLE` 5 s, the Censer-bearer `KINDLE_CENSER` 2 s; walking,
  turning or a Halt breaks it off; one knight a brazier; a kindling knight doesn't fire). A lit brazier
  lights its hall for good (`computeLight`), so no shaft in its light spawns (`spawn` skips lit shafts),
  ghosts in it show and the Unquiet's path field avoids it; kindling mends `KINDLE_MEND` 1 touch of plate
  for every knight in its light (without it the long mission wore your two touches away: about 3 minutes,
  against the Bone Gate's 48 s). All six lit: the Translation opens on the landing (a mission with no
  anchor tiles uses the landing, `S.anchor`) after `translate` 45 s (30 was too short to walk home from
  a far hall), and the Unquiet keep coming meanwhile (`rush`). Spawns quicken with braziers lit.
- **Wailers** (`WAILER`; a cold spot is a Wailer's group `wailer` 30% of the time, the Wailer at the back):
  2 hits to lay, slower (0.6 s a tile), and they stop `keep` 4 path-steps off once a knight within `range`
  6 can see them (`hearers`). Every `gap` 7 s (first after 2.5 s) the cry shakes every knight in earshot
  for `secs` 3.5 s (−`pen` 0.3 to every shot, his bearing down lost) and takes `still` 8 off the Stillness
  (`wail`). **Marking** (`order` `mark`): tap a ghost to face it and mark it; he shoots the marked one
  first whenever it's ahead of him (a gold reticle on it while he's selected).
- **Screen:** braziers drawn on the map as stone plinths with an iron bowl; lit ones throw a warm glow
  over their hall and burn (`drawBraziers`), cold ones pulse faintly so you can find all six, a kindling
  knight shows a gold progress ring; Wailers violet with an open mouth (art `cc_wailer_top`), their cry a
  violet ring; a shaken knight trembles with a violet ≈; the HUD counts braziers; the ⓘ help explains it.
- **Sim:** the careful bot goes brazier to brazier (the unlit one nearest the lance), the Censer beside it
  and the rest round him facing the longest way in (`lightPosts`); on the way it stops to face a threat
  within 4 tiles, except on the way home; a changed post re-routes a knight mid-walk; it marks Wailers.
  Last run (100 games): Bone Gate careless 69%, careful 97%; Crossing careless 0%, careful 69% (1.4
  knights lost in a win); **Lamplit Way careless 8%, careful 63%** (0.8 knights lost in a win, about 3 minutes).

### Mission 4, the Sealed Ossuary (build step 2, December 2026)

- **Map** (31 × 22): the ossuary across the north (a wide hall, four shafts) with four ways out, each a
  doorway at the head of a short corridor down to the **gallery** that runs east and west below it (a shaft at
  each end). The way home runs south from the gallery's middle **between two short ossuary walls** (two bone
  tiles each side, a small room with a shaft behind each), named in the briefing as the charnel niches, then
  into a vestibule and the landing.
- **Tiles:** `D` a doorway, `C` a doorway under a cracked roof, `=` a sealed door and `R` a roof-fall (solid
  and opaque to everyone, ghosts too: `solid` / `opaque`), `M` Mary's post at the handover. The map strings
  are changed in place (`setTile`), and the screen redraws its cached map when a way closes.
- **Seals:** `{type:'seal', x, y}`: the knight walks to the nearest side of the doorway (never through it),
  faces it and seals it in `SEAL` 4 s (`sealOrder`, `sealStep`). The lance has `seals: 3`. He can't fire while
  he works, but a ghost ahead of him in his light, or anything standing in the doorway, pauses the seal
  and he fights (`k.seal.paused`); it carries on after. Moving or Halt drops it.
- **The cracked roof:** Holy Fire whose burning tiles include a `C` doorway (no knight in it) brings the roof
  down (`R`), laying any ghost in it. Three seals and the roof close the four ways.
- **Holding:** if the last open way can't be closed (no seal and no fire), a knight beside it with the
  doorway in his light holds it; at `HOLD_WAY` 45 s it counts as closed (`holdStep`). A gold bar fills over it.
- **Spawning:** shafts inside the ossuary (worked out at start: their passages touch a doorway and not the
  landing, `S.wing`) send the cold `wing` 70% of the time while a way's open; cold never comes up a shaft
  behind a sealed door (only shafts the ghosts' path field reaches, for every mission). It thickens as ways
  close (`late` = closed / 4), then the Translation (40 s) and the rush home.
- **The handover:** when the last way closes, Mary hands you the Reliquary (`S.relic` = you: the cold spots
  are now yours to feel) and walks to hold the door alone (`k.script = 'hold'`: she takes no orders, walks
  to her post, faces it and keeps Vigil; at the vestibule's `M`, or beside a way that was held). When the
  Translation opens she comes through last, wounded (HP 1; carried, if she fell), and Lumen sends her home
  to mend: the lance is yours, sergeant.
- **Paths:** a knight's path keeps out of the doorways unless there's no other way (`pathFor` tries without
  them first, then squeezing past brothers, then through them), so a brother standing in the gallery doesn't
  send him the long way round through the ossuary.
- **Screen:** doorways drawn with iron-bound posts, open ones pulsing dashed gold (the cracked one dashed
  orange, cracks and grit on its flags), sealed doors as oak boards with a red wax seal and a turning gold
  glyph ring, the roof-fall as heaped stone; a sealing knight shows a progress ring (red while he fights);
  tap a doorway to seal it with the selected knight; the HUD counts ways closed and seals left; Mary's card
  says she holds the door and her orders panel says she takes none.
- **Sim:** the careful bot works the way nearest the lance (`wardPosts`): Halloran burns the cracked roof from
  the gallery (keeping a charge for it), a Star-Knight seals the others with guards in the gallery facing
  along it, and the way that's left is held. **Last run (100 games): careless 6%, careful 66%** (1.45 knights
  lost in a win, about 2.5 minutes); the other three missions unchanged.

### Mission 5, Bells for the Living (Act II begins, December 2026)

- **The lance in Act II** (`LANCE2`, missions with `act: 2`): you as **Sergeant**, with the Reliquary
  (`S.relic` = you from the start) and Rally; **Sister Aveline**, a green Star-Knight in Mary's place (art
  `cc_aveline`, the archer's face stands in); Cuthwin, Ysmay and Halloran. The briefing and the big moments
  are spoken by you (`leadFace`). The campaign roll (who's alive between missions) is still to come.
- **Map** (31 × 22): the chapel crypt in the north (six villagers, `V`, and a shaft at each side passage), a
  gallery across the middle with shafts at its ends, and three ways down to the landing: **the quick way**
  straight down the middle between two short bone walls (with a shaft behind each), or **the long way** round
  the west or east passage, which meets the middle at a second junction with shafts of its own.
- **Villagers** (`S.folk`, `N.FOLK`): hidden until a knight comes within `wake` 3 tiles with a clear line; then
  all those hiding with them come out and follow that knight (`lead`), at `walk` 2 s a tile (half a knight's
  pace). They take no orders. A ghost within `fear` 3 tiles with a clear line makes them **panic** for 3 s
  and run from it (`run` 0.8 s a tile); a ghost beside one touches it (`touch` 50% each exchange) and it dies.
  Ghosts hunt them as they hunt knights (they're in the ghosts' path field), can't pass them, and knights
  can't shoot through them. If their knight falls they follow the nearest one in sight, or wait (?) until a
  knight comes back. A knight walking into one edges past (they trade places); one walking into an idle
  knight does the same, so nobody blocks a passage for good. On the landing they're **safe** and kneel at its
  back, out of the way.
- **Goal:** four safe (`need`), then the Translation opens in 30 s; anyone else on the landing goes too. Fewer
  than four left alive and the mission fails. The score adds 120 a villager saved; the end screen shows them.
- **Paths:** two knights meeting head-on in a passage now edge past each other instead of standing stuck
  (every mission).
- **Screen:** villagers drawn as hooded brown figures (art `cc_villager_top`), dim while hiding in the dark, a
  red ! when panicking, a ? when waiting, a dot in their knight's colour when following, a blue ring when safe;
  the knight's card says how many follow him; the HUD counts the safe, the lost, the panicking and the left
  behind; Rally is on your orders bar.
- **Sim:** the careful bot sends whoever's nearest into the crypt; the villagers' knight leads them home up
  the middle a step at a time, waiting while the last of them is more than (number + 2) tiles behind; two
  knights hold the junction by the landing; two hold the crypt's side passages while they're in it, the
  first junction while they pass it, then walk behind the last of them facing back; at the end everyone takes
  the landing tiles furthest from its mouth (`rescuePosts`). **Last run (100 games): careless 1% (it
  leaves villagers behind and runs out of time), careful 67%** (4.2 villagers saved a game, 0.4 knights lost
  in a win). The head-on fix moved the others by a point at most: Lamplit Way careful 68%, Sealed Ossuary 65%.
- Still to come in build step 2: revenants; the bound dead are with the necromancers in step 3.

