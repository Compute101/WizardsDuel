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

## Next, if wanted

Wrenford's 23 doors and Hollowmere's west bank, on `TownHouses.make`.
