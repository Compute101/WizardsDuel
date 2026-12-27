# Houses worth going into

The user: "You often can't go in the houses in Anvilmoot. Or if you can they're just empty. Can you think of
something interesting to put in town houses? I remember Baldur's Gate was fun to explore."

Why they were empty: a house in a `safe` town never rolls an encounter (`rollEvent`), and Anvilmoot's fronts weren't
doors at all.

## The rules (Anvilmoot first)

- Every front opens. Every house is somebody's: a trade, a reaction to you walking in, hours of their own.
- Something in every room to read, and something you could take. Taking it is a risk, not a free chest.
- About half the houses hold a story; the rest hold a thread to one of them (a box in one house, its numbers in
  another; a gossip who points at whatever you haven't found).
- Stories turn on listening rather than fighting. The only fight can be avoided by asking one more question.
- Little explorers may go everywhere: hide and seek (a pack of cards a day) and the lead soldiers are theirs too.

## As built

| House | Who | What |
|---|---|---|
| Far west | Geale Knok | Knits jerseys for badgers; gossip about whatever you haven't found |
| | Kobalt and Kromeam Krak | The chalk line: three messages, the hammer, the ledger. Or a wall |
| | Kunif and Beril Glaodh | The badger in the bath |
| Moot-Hall | Zpekul Zaighead | The ledger; swear a grudge; old grudges |
| East of the Gate | Peutar Hamma | A box he can't open |
| | Agate Klaidhav | Eleven letters she couldn't deliver |
| | Zoldar Beinn | The model town, and the door that isn't there |
| | Orainze Kradh | Stonebread: a small heal once a day (up from 3 a.m.) |
| Far east | nobody; Dab Sculley | A burglar stuck in a window: guard, let go, or halves |
| Lower rows | Hemati Gova | The knocking under the floor |
| | Dolomi and Billon Meatailt | A birthday for a son who isn't there; his letter is in the Delve |
| | Garnet Ruble and three children | Hide and seek |
| | Brazz Armakhd and Duv Biodak | The painted army: Lead Soldiers |
| In the cliff | nobody, for 1,100 years | The Sister's Room |

**Lead Soldiers:** 6 × 7 squares, seven rounds. Shieldwall, Hammerers, Crossbows and War Badgers against Duv's
goblins, orcs and Varg. Hit rolls, armour saves, combat result, a nerve test and rout, as a small nod to rank and
file wargames. Standing and letting them come on beats charging, which is what the veterans tell you.

**Numbers:** good name +1 to +3 a kindness, −2 for walking out with something; prizes 5 shillings to a crown, the
Sister's box 2 crowns.

## As built: Gilden

The shared parts (doors, hours, painting people, taking things and being caught) moved out of Anvilmoot's script
into `js/town_houses.js` (`TownHouses.make`), which any town can use; the rest of the game asks `TownHouses`, never
a town by name. Gilden is `js/gilden_houses.js`, words in `dialogue/gilden-houses.md`, state in `quests.gdh`.

Eleven rooms by hand, sixteen neighbours with their doors open (one line, then another; their own thing to look at;
their own hours), and every other front answers through the letterbox (`knock`), so there are no empty rooms left in
Gilden. The Salt Purse is as it was.

| Where | Who | What |
|---|---|---|
| Counting-house Row | Barnabas Gavell | The Blind Auction, once a game day |
| | Mrs Fipps, Ambrose Tallow | A clerk's ghost, nine to five, owes 3d. for a pie. Ask Mag Thrush. Kindly: a free bed for good. Or unmake him for 10 shillings |
| | Quibley and Penn | A missing penny, and a cat on the staff. Slipping them yours makes it worse |
| Top street | Mrs Bellweather | A wardrobe that goes down to the docks: keep quiet (cheap draughts, 2 a day), take a cut, or tell the Harbourmaster (a crown, Varenne +1, the house shut up) |
| | Ottoline Daube | Your portrait, four ways, on her wall for good |
| | Tansy Whirligig | Galestone under the floor: settle it (a dispel), or let the house go |
| | Miss Pinchbeck | Three lifts from a coat of bells. Passing makes being caught 0.6 as likely, in any town (`quests.houses.light`) |
| | Mistress Pry | Points at whichever of these you haven't found |
| Ropewalk | Jago Tench | Rope |
| | Captain Sprake's heirs | Who has been coaching the parrot, and where the will is |
| | Big Annis, Noll Tregear | A treasure map, 1 shilling, the same one everybody gets. It's good |

**The Blind Auction** (`js/blind_auction.js`): four crates, four pokes (lift, shake, sniff), three buyers who each
know one thing. `node tools/auction_sim.js`: bidding blind makes about 12d. a sitting on average and loses on most;
poking first makes about 32d. and comes out ahead 6 times in 10; a little explorer, with counters and no limit on
pokes, nearly always wins.

**Caught in Gilden:** the same odds as Anvilmoot; refusing the Watch's fine costs a point with each great house.

**Little explorers** can sit for a picture, let the house go, talk to the parrot, follow the map and play the
auction (a pack of cards each for the house, the map and the first auction of the day).

QA: `node tools/qa/gilden_houses.js [rooms|rooms2|stories|more|auction|kid] [phone]`.

## As built: Wrenford

The user: "Wrenford already has a lot going on, so bear that in mind." So a lighter touch than Gilden: **nothing
here is a quest**. No journal lines, no fights, nothing that needs another town or gets in term's way; each thing is
over in its own room (the goose takes two). `js/wrenford_houses.js`, words in `dialogue/wrenford-houses.md`, state in
`quests.wrh`.

Six homes and three public rooms that used to be generated and empty. The other six fronts answer through the door.
The inn, the Library, the Schools, the Laboratory, the four chapels and every staircase are as they were. Four of the
householders are the guides who stand about by day, at home from 19:15 with the art they already had.

| Where | Who | What |
|---|---|---|
| St Guilles | Everard Quince, Peregrine Tubb | A goose ate his essay: 2 shillings for what's left |
| | The Bird and Bell: Barney Stout, Dr Inkpen, Mr Brackley | A story, one choice a day for three days (noon to 2, or 5 to 11). The book you helped with stays on the shelf; 5 shillings |
| Queen Street | Moll Kettle (evenings) | The geese. Read to Duchess and she goes to sleep |
| | Wat Hollis (evenings) | What Wide Street has dropped, in jars; a penny of yours |
| | Nan Pottle (evenings), Granny Pottle | The dons by their washing. One gown has chalk on the knees (a hint at the Year's plot, unnamed, and different once it's over) |
| | The Proctors' Office: Mistress Ruddock | Pay a fine in advance (a shilling): the next time the Bulldogs would come about what's missing, they don't |
| | Enoch and Goody Sparrow | Three buns, three flags, exactly one true: where's the sixpence? Once a day, a new one each time, always with one answer (`setBuns`) |
| | Mrs Thrupp | 214 letters about the noise, and what's under the bed |
| Radwell Square | The University Church: Jethro Toll | Ring five bells in the card's order; a shilling the first time |

**Caught:** the usual odds; the guard is a Bulldog, and being shameless only gets a letter sent to your college.
**Little explorers** can ring the bells, shake the buns, read to the goose and make the story up (all in one go; a
pack of cards each for the story and the bells). QA: `node tools/qa/wrenford_houses.js [rooms|stories|kid] [phone]`.

## As built: Hollowmere

The last town before Corvanthe, so its houses are about going in, and waiting for whoever did. All nine fronts on the
west bank and the Chapel of the Watcher; the Drowned Crow and the ruined east bank are as they were.
`js/hollowmere_houses.js`, words in `dialogue/hollowmere-houses.md`, state in `quests.hmh`. The market now shuts at dusk
(`night` on its people in `js/explore_folk.js`; Master Orme stays), and its people go home to these houses in the art
they had.

| House | Who | What |
|---|---|---|
| Chapel | Brother Simmon | **The Book:** sign it, go into any part of Corvanthe, come back and be ticked off (a potion the first time, then 2 shillings) |
| A house in mourning | Gabe Rudge, Cobb, Alfie, Little Tom | **Four dead gleaners, hiding from their own funeral.** Teach them what's really in Cindergate (three questions) and they come back from the dead next day, well or badly (10 shillings either way), or tell them their wives know (5) |
| Next door | Dulcie Rudge, Winnie Cobb | They've known since Tuesday, by a glass against the wall. The Market Board changes afterwards |
| Bessie's kitchen | Bessie Hesketh (evenings, and 3 to 6) | A fresh pie each day for everybody not back yet. Yesterday's: +5% HP a day. Sign the Book and there's one with your name on it: +25% once you're out |
| The Lit House | Dame Philippa Sarn | **The song duel:** four sung lines say strike, ward or unbinding; answer each from memory (ward beats strike, unbinding beats ward, strike beats unbinding), three of four wins. 5 shillings, then 1 a day. Winning gets you Jocelyn Reeve's glove: lay it on the Banner Bridge after dark for one last pass (a cutscene), then tell her (a crown) |
| Mrs Tidy's | Mrs Tidy, Lettice Wick, Dunnock (evenings) | Beds by the shift. Two people share a bed and have never met; ask both, and next day they do (5 shillings). Lettice also wonders who lights the lamps in Gloamside: ask the Lamplighter there about Hollowmere's, and carry a letter each way (5) |
| Property | Lorimer Tuck | A house in Cindergate for 10 shillings. The tenant pays rent, which horrifies him: cinderglass every 3 days, five times (1, 1, 1, 1, 3), each with a letter |
| School for Gleaners | Ma Cutler, Barnaby in a sheet | Grandmother's footsteps: six paces in eight goes, by listening to him hum. 1 shilling a day. Playing it well wins about 46%, never listening 13%, always running 8% (`CREEP`, measured by the QA) |
| Charms | Zenobia Pym, Squib | Four charms, one a real word of power (`GLYPH_SETS`); the chart on the wall gives the signs' names. 5 shillings, then 1 a day |
| Traders' lodging | Torvi, Grimma, Gunnulf, Hrafna (evenings) | One pot, four cooks: find the two things that go together, one try a day; then a bowl a day, +10% HP. Torvi's own talk works here too, Durin's letter included |

**Caught:** the usual odds; the guard is the Market Reeve. Gabe's crew can hardly call out, so nobody there minds.
**Little explorers** can creep up on the sheet (no luck in it: he only turns when he's stopped humming), find the signs,
have a pretend duel with the lines sung again, cook, say boo, and be in the Book, with a pack of cards a day for each
of the first four and one each time they come back. Dame Philippa's bridge isn't offered to them.
QA: `node tools/qa/hollowmere_houses.js [rooms|stories|more|kid] [phone]`.
