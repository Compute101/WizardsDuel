# Spelljacks: part fighter, part mage

A plan (December 2026). **Built so far, in the Arena: Ambush, Hunting and the Oath; Shadow, Song and
Light** ("As built", at the end). Every other number is a
first guess for the team trials (`tools/qa/tech_trials.js`) to correct.

**The user's brief:** rogues and hybrid mages: weaker fighters with some magic. Ten examples (below), made from upgrades
that can be mixed and matched, so that you can also make kinds nobody listed. Leather armour is what allows rogue
abilities; moving and dodging were kept back for them (`docs/companion-fighters-design.md`).

## The name (decided)

They're **spelljacks**. The user's word: jack of all trades, a working jack (a steeplejack, a lumberjack) whose trade
happens to be magic, and a hint that they pinched it. ("Wizards study it. I just work here.") They were called mavericks
at first, and the code still shortens that to `mav` (`mavStep`, `mavPlan`, `MAV_AI`, `mav` in `fighters.json`). **Half-gown** is what the University calls them: anybody who does magic without a degree. It's an
insult, so it's for dons, Proctors and the occasional snob to say, never a spelljack of themselves and never the game's menus.

## The idea: a weapon, a craft and a gift

- **Weapon:** what they hit with. It sets reach, Attack and piercing, as for any fighter.
- **Craft:** a trick of the body. No mana and no glyphs. Needs leather or less (only the Oath allows more).
- **Gift:** a small magic. Costs mana, is cast, and can be dispelled or seen through like any spell.

Seven crafts and eight gifts make 56 pairs before the weapon is chosen. Each is a track of **three steps**.

### What makes any pair work: openings

Writing 56 special combinations isn't possible, so crafts and gifts meet through one shared rule:

> **Gifts make openings. Crafts use them.**

A foe has an **opening** when they can't see you (hidden, or fooled by an illusion), or are hexed, rooted, dazzled, or
off balance. Every gift makes one in its own way, and every craft has something extra to do with one. So a new gift works
with all the crafts at once, and the other way round.

- **An opening is used up** by the spelljack's blow that takes it, and one spelljack can't open the same foe two rounds running.
- **It doesn't stack** with off balance's ×1.5: the better one counts.
- **Friends can make them too.** Kazt's Shield Bash puts a foe off balance, which is an opening for your assassin.

**Why this should balance.** Making an opening takes a turn, and using it is worth about two blows. On bare skin that's no
gain. Armour comes off every blow, though, so one big blow beats two small ones. At Attack 5:

| Foe wears | Two plain blows | Hide, then one at ×2 |
|---|---|---|
| Nothing | 10 | 10 |
| Mail (2) | 6 | 8 |
| Half plate (4) | 2 | 6 |
| Plate (5) | 2 | 5 |

So a rogue is a good answer to a knight and an ordinary one to a goblin. Plate stays worth its price, as nothing strips it.

## Crafts

| Craft | Step 1 | Step 2 | Step 3 (from Elite) | On the map |
|---|---|---|---|---|
| **Fencing** (sword and dagger) | **Parry:** Attack, and the first blow at you that round does half | the parried blow is answered for half your Attack | **Flourish:** strike an opening twice, ×0.75 each | wins a duel of honour without a death |
| **Ambush** | **From Nowhere:** ×2 into an opening (bows ×1.5) | that blow lands before anyone else's | a kill puts you back in hiding, free | first strike when you start the fight |
| **Footwork** | **Slip:** foes beside you don't stop your move | **Dart:** a step away after your blow | **Dodge:** move two tiles or more and the first blow at you misses | always gets away on the road |
| **Thievery** | **Light Fingers:** a Grapple takes a potion or coins | **Dirt in the Eyes:** makes an opening, no mana, once a fight | **Tangle:** a foe with an opening loses their next Attack | locks, traps, pockets, better odds when stealing |
| **Hunting** | **Quarry:** mark one foe; +2 to your blows at them, and they can't hide | an opening on your quarry also pins them | friends get +1 at your quarry | tracks: what's ahead, and who |
| **Open Hand** (no weapon) | fists as good as a sword, and a Guard answers with both hands | **Turn Aside:** a Guard stops arrows too | **Flurry:** three blows at ×0.5; into an opening, ×0.75 | takes no weapon into a place that forbids them |
| **The Oath** (armour) | may cast in mail | **Interpose:** take a blow for a friend beside you; brigandine and half plate allowed | plate allowed; into an opening, your blow also mends the friend beside you for 4 | trusted by guards and temples |

## Gifts

Each has an element, so the existing glyph sets, minigames, wards and opposites all apply.

| Gift | Element | Step 1 | Step 2 | Step 3 (from Elite) | Opening | On the map |
|---|---|---|---|---|---|---|
| **Shadow** | Dark | **Hide** for a round; striking shows you | two rounds | hide a friend instead | they can't see you | walk past Echoes and crews |
| **Illusion** | Arcane | **Double:** a false you takes the next blow | two doubles | swap places with a double | whoever struck the double | a disguise; new things to say |
| **Hexing** | Dark | **Falter:** their blows do a quarter less, 2 rounds | **Unluck:** one pick in three goes wide | a hex jumps to another when its bearer falls | whoever you've hexed | people tell you things, to make you leave |
| **Imbuing** | yours to choose | your blows are of that element until you stop: magic, so armour doesn't count but a ward does | its rider too (gust, drench, scorch) | change element freely | foes weak to it, on the first hit | light, warmth, a frozen puddle to cross |
| **Song** | Air | **Courage:** friends' blows +1 within 3 tiles | **Lullaby:** a foe may lose their next pick | two songs at once | whoever the Lullaby catches | busking, calming a crowd or a cub |
| **The Wild** | Earth | **Snare:** a foe is rooted | **Beast:** a hawk or wolf fights beside you, one body | the ground hides and mends you while you stand still | whoever is rooted | animals talk to you |
| **Light** | Arcane | **Lay on Hands:** mend a friend beside you | **Dazzle** | cleanse as you mend | whoever is dazzled | a lantern; a dressing goes further |
| **Spellcraft** | yours to choose | a strike and a ward of one element, inner ring | its dispel | the middle ring | whoever your strike hits | small practicals, licences |

Imbuing makes a blow magic, so an imbued bow answers plate and a warded wizard answers an imbued bow.

## The ten, built from the parts

| Your idea | Weapon | Craft | Gift | How a fight goes |
|---|---|---|---|---|
| Duelist | sword and dagger | Fencing | Spellcraft | a spell to open them, then a Flourish |
| Thief | knife | Thievery | Shadow | robs them, and isn't there |
| Assassin | knives | Ambush | Shadow | hide, wait, one blow at the knight |
| Bard | crossbow | Hunting | Song | a song kept up, bolts between verses |
| Ranger | bow | Hunting | The Wild | snare the quarry, then shoot it |
| Beacon (warrior of light) | sword, mail and up | The Oath | Light | stands by the hurt and mends them |
| Trickster | knives | Footwork | Illusion | they hit the double; she's been and gone |
| Brigand | bow | Ambush | Hexing | a hex, then an arrow into the bad luck |
| Elemental monk | fists | Open Hand | Imbuing | burning hands, and arrows turned aside |
| Magic archer | bow | Footwork | Imbuing | the right element for each foe, from a safe distance |

**Some nobody asked for:** a witch-knight (Oath and Hexing), a masked fencer who is in two places (Fencing and Illusion), a
temple boxer (Open Hand and Light), a poacher (Thievery and the Wild), a drum-major in mail (Oath and Song).

## Growing

The same levels and rhythm as other fighters, on the same Techniques tab (`js/tech_path.js`):

| Level | Steps |
|---|---|
| Recruit | step 1 of a craft and step 1 of a gift |
| Veteran | +1 |
| Elite | +1; step 3 is allowed from here |
| Champion | +2 |

**Six steps in all, and you choose each one:** go deeper, or open a new craft or gift. At most four tracks. So a Champion can be:

- **a master:** one craft and one gift, all the way (3 + 3)
- **a blend:** three tracks at step 2. An assassin who takes up Hexing (Ambush 2, Shadow 2, Hexing 2) has two ways to make an opening
- **a dabbler:** 3 + 1 + 1 + 1

They take steps **instead of** the physical and weapon techniques, or they'd simply be better fighters. For a named
companion you choose the steps, within who they are (below).

### Keeping their theme

The user: you should pick a companion's steps, but that could water the theme down. So the choice is real, and the edges
are theirs:

- **The starting pair is theirs for good.** You can't swap it, and its first steps are already taken.
- **A short list of others:** two more crafts or gifts that suit them, not all fifteen. The rest they'd refuse, and say why.
- **Step 3 only in their own pair.** Others stop at step 2. So a master is always a master of their own trade.
- **One ability nobody else has** (a perk, like Hold the Line), which grows with their level whatever you pick.

Ordinary spelljacks (hirelings, foes) have no list and can be any mix, so the odd combinations are met there.

## The numbers to start from

| | Soldier | Spelljack | Wizard |
|---|---|---|---|
| HP | 30 | 24 to 28 | 29 to 52, most about 40 |
| Attack | 5, in mail | 4 to 5, in leather | 3 to 6, no armour |
| Mana | none | 4 to start, at most 8, +2 a round | at most 20, +4 a round |
| Magic | none | gifts, inner ring | the whole wheel, every ring |

- **Casting:** yours is the usual minigame at the inner ring (two glyphs, three on Hard). A companion's rolls to land, as companions' spells do now.
- **Upkeep:** hiding, songs and an imbued weapon cost 1 mana a round, half a spelljack's income. Two at once and nothing comes in.
- **What beats them:** a wizard with a big burst, mage sight (it already sees through Thessaly's Veil), a dispel, and being caught in a Grapple.
- **Where:** the battlescape and Explore only. Duels, tabletop and Winks don't change.

## What the game already has

| Needed | Already there |
|---|---|
| Hiding | Ponder's Vanish: blows miss, hexes can't find you, a dispel ends it, striking shows you |
| Seeing through it | mage sight (`mageSight`, `seesThrough`) |
| Openings | off balance (`offBalance`) |
| Striking first | Set Spear's `actionPriority` |
| Dart | Fighting Retreat's step back |
| Interpose, Snare, Lay on Hands | Protect, Entangle's root, companions healing friends |
| A beast, or a double | minions as bodies, with stances |
| Imbuing | Grozdak's Forge-Fists, Mirel's simulacra, the captain's runed blade |
| Casting in armour | `castsInArmour`, which nobody has yet |
| Choosing steps | the Techniques tab and its icons |

**New work:** openings as a rule, Slip and Dodge in the movement, a fighter seat that has mana and gifts, and the AI. **The
AI is the hard part:** it has to plan two rounds ahead (open, then strike), and today it picks one round at a time.

## Fits with what's decided

- **Unlock is Ponder's.** Thievery opens ordinary locks and small wards; the great ones still need him.
- **Fly is Tuppence's**, so no gift flies.
- **Music was kept for a future bard.** Song is that, using the ideas noted then (Courage, Lullaby, Dirge).
- **Stillmark:** a gift is casting, so it brings the witch-finders. A craft isn't, so a spelljack is a good friend to have there.
- **Jago Nightjar** (Velumbra), a bowman who throws lantern oil, would suit Hunting and Shadow.
- **Little explorers** don't meet them, except perhaps a bard.

## Who can be one (decided)

Companions first, then foes (crews' leaders and hired blades, from Veteran up) and hirelings. **Your own character is always a
wizard:** it's the story the user wants.

## The first three (agreed)

**Keep Verity's trade coy** (the user's rule: children play this). Nobody in the game says assassin, kill or murder about her
work. She "makes arrangements", "keeps appointments" and "closes accounts"; her card says *V. Sloe, Discreet Arrangements*.
Grown-ups will work it out. "Assassin" is only this page's word for it.

**The warrior of light is called a Beacon** (suggested; "warrior of light" was a mouthful).

| | **Verity Sloe**, discreet arrangements | **Ludo Merriman**, bard | **Garrick Fitch**, Beacon |
|---|---|---|---|
| Starts with | knives, Ambush, Shadow | crossbow, Hunting, Song | sword and mail, the Oath, Light |
| Could also learn | Footwork, Hexing | Footwork, Illusion | Fencing, Spellcraft |
| Refuses | Light ("People would see me"), Song | Ambush ("Nobody claps"), Hexing | Shadow, Thievery |
| Their own ability | **The Appointment:** names one foe as a fight starts; her first blow at them goes through armour | **Encore:** once a fight, a friend's last pick happens again, weaker | **Not Today:** once a rest, a friend who'd fall beside him doesn't |
| Who | Made arrangements for the great houses of Gilden. Very polite. Keeps receipts. Nobody will quite say what for | Writes ballads about people he travels with. They're good. They aren't accurate | A gleaner who lost his crew in Corvanthe and goes back in for other people's. The light came the first time he carried somebody out. He doesn't know why, and would rather not be asked |
| How you meet | A house has paid her to see to you. She introduces herself first, as she thinks the fee was insulting | Singing about you in an inn, before you've met, and getting it wrong | In Cindergate, with a wounded stranger on his back and Echoes behind him |
| Home | Gilden, the Salt Purse | the Drowned Crow, Hollowmere | the Gleaners' Rest, Cindergate |
| Likes | punctuality, being paid, Kazt's worrying | an audience, trouble, Ponn | people who go back for people |
| Doesn't like | mess, Thessaly (an old client) | being corrected | leaving anybody behind |

## Building it

1. ✔ **The assassin, in the Arena:** openings, Ambush and Shadow, mana for a fighter, the AI's two-round plan. If this isn't fun or
   won't balance, we find out before the other thirteen tracks exist.
2. ✔ **The bard and the Beacon:** Hunting, Song, the Oath, Light; then the tracks the three can also learn.
3. **The rest of the tracks**, and the steps on the Techniques tab.
4. **Trials:** each pair against a plain fighter of the same level, aiming for 45 to 55%, then every craft with every gift to
   find the pair that's too good.
5. **The three companions**, their joining, lines and art; then what crafts and gifts do on the map.

## As built: Ambush and Shadow (January 2027)

**The Quietblade** (`quietblade` in `fighters.json`; HP 26, Attack 4, leather, a pair of knives) is a fighter for the Arena's
test bouts, either side. Put one behind your wizard and press Fight: **fighters on your side in the Arena can now be led**, and
a spelljack starts that way. Her path is fixed for now (`mav`): Recruit Ambush 1, Shadow 1; Veteran Shadow 2; Elite Ambush 2;
Champion both at 3. Choosing steps comes with the Techniques tab.

| Rule | Now |
|---|---|
| **Mana** | starts at 4, +2 a round, 8 at most |
| **Hide** | 4 mana and 1 a round, so there's a round in the open between one and the next. Blows and curses miss, nobody stops her moving, foes pick somebody else. Attacking or Grappling shows her |
| **Seeing her** | mages and Echoes may (mage sight, as with Thessaly's Veil); a dispel finds her; a silence staff stops her casting |
| **From Nowhere** | ×2 into an opening, and 3 points of their armour don't count; not the same foe two rounds running |
| **Openings so far** | she's hidden; they're off balance, or rooted |
| **The answer to her** | Guard when you can't see her. It stops the blow, though there's nobody to answer. So she Grapples foes who keep Guarding |

**What the trials changed.** At 3 mana she hid every other round and was never in sight: she won every fight. When a Guard
answered her as usual, hiding was worth nothing. At Attack 5 she won about 70%; at 4, with HP 26, she's about even.

| Trial | She wins |
|---|---|
| In a halberdier's place beside a halberdier and an archer: Recruit / Veteran / Elite / Champion | 52 / 45 / 63 / 49% (30 to 80 fights each, so give or take 6 to 9) |
| Alone against a soldier, recruits | 60% |
| Beside Cinder, against a soldier and Cinder, Veterans | 43% |
| The first team against one with a knight, Elite | 12% (a halberdier in her place: 7%) |
| Alone against a weak Fire Echo, Veteran | 3%: it may see her, and its blast can't be Guarded |

So she's an even trade for a soldier, and **she doesn't beat knights yet**, as the plan hoped: 6 damage every third round is too
slow for 44 HP. That's for Hexing, or a friend's Shield Bash, to help with.

**In the code:** `SPELLJACK`, `CRAFTS`, `GIFTS`, `openingOn`, `takeOpening`, `hideOne` in `js/duel/fighters/spelljacks.js`; `mavPlan` / `MAV_AI` in
`js/field_battle.js` (the AI: who's worth it, hide on the way, strike from there); `strikesUnseen` for the Guard. Tests:
`node tools/qa/spelljack.js`; strength: `node tools/qa/tech_trials.js level <team>/<team> <n> <level>` (`LOG=1` prints a fight).

**Not yet:** companions' odds of a Hide failing (hers always work), a wizard's Dispel chosen on purpose to find her, her own art.

## As built: Hunting and Song, the Oath and Light (January 2027)

**The Balladeer** (`balladeer`; HP 18, Attack 3, pierce 3, leather, a light crossbow: At Range) and **the Beacon** (`beacon`;
HP 28, Attack 4, a sword, mail), for the Arena like the Quietblade. Mana and levels are the same as hers.

| Track | Step 1 | Step 2 | Step 3 |
|---|---|---|---|
| **Hunting** | whoever you last Attacked is your quarry: +1 to your blows at them, and they can't Hide | a blow into an opening pins them | friends' blows at them +1 |
| **Song** | **Courage** (3 mana, 1 a round): friends within 3 tiles, and the singer, hit 1 harder | **Lullaby** (3 mana, 5 tiles): two times in three a foe nods off and loses their next pick, an opening; not the same foe again for 3 rounds | **Heart's Ease** (3 mana, 1 a round): a second song; friends in earshot mend 1 a round |
| **The Oath** | casts in mail | **Interpose:** the first blow each round at a friend beside them lands on them, a quarter softer; up to half plate | a blow into an opening mends whoever needs it most beside them, for 4; plate |
| **Light** | **Lay on Hands** (3 mana): mends 5, yourself or a friend beside you | **Dazzle** (3 mana, 4 tiles): an opening till the end of next round, and a third of their blows go wide; Hands mend 6 | Hands lift their worst curse too |

| By level, a spelljack in a halberdier's place beside a halberdier and an archer | Recruit | Veteran | Elite | Champion |
|---|---|---|---|---|
| Balladeer wins | 63% | 43% | 59% | 63% |
| Beacon wins | 61% | 44% | 58% | 62% |

(40 or 50 fights each, give or take 7 or 8.) **Together they're more than the sum:** the three of them against a soldier, a halberdier
and an archer win 72% at Veteran and 87% at Champion. Alone against a soldier as recruits, the Beacon wins 98% (he outlasts
them, in about 26 rounds) and the Balladeer 93%.

**What the trials changed.** Lay on Hands began at 8 and the Beacon won nearly every fight: healing more than a blow does can't be
beaten. His brigandine at Veteran gave him 87%, so he wears mail till Champion, and brigandine then (the Oath would allow
more). Hunting's +2 went to +1, and Heart's Ease from 2 to 1: a small number, had by everybody, every round, is a big one.

**In the code:** every gift's pick is `{gift: id}` (`GIFT_PICKS`: track, step, cost, reach; `castGift`, `giftPick`, `canGift`);
`mavBonus` adds songs and quarries to an Attack; `blowLanded` is what a craft does with an opening it has taken;
`interposerOf`; `oathArmour` in `fighters.json`; `giftAI` in `js/field_battle.js` (who to mend, when to sing). A new gift goes
in `GIFTS`, `GIFT_PICKS`, `castGift` and `giftAI`; a new opening in `openingOn`.

**Still to build:** Fencing, Footwork, Thievery and the Open Hand; Illusion, Hexing, Imbuing, the Wild and Spellcraft.
