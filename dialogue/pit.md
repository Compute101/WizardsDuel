# The Xangar pit

The people of the Red Wallow, the Xangar fighting pit in the Mire. Used by `js/explore_pit.js`; how to read and edit this file: [README.md](README.md).

## PEOPLE

_each one's lines, said in turn when you talk to them (their names and titles are in the script)_

### xg_pitboss

**Tugg'rurr** `lines`
- An old orc woman with one milky eye bangs a ram-skulled staff on the boards. "A wizard! On my sand! Good. The sand is hungry and the Xangar are bored."
- "Fair fights, to the finish, then a drink with whoever's standing. That is the whole law of the Wallow. Lagg'virr mends the rest."
- "Respect is earned one bout at a time. Climb high enough and the Red Tusk will notice you. Most wish he hadn't."

### xg_bookie

**Yuxx'pukk** `lines`
- A lean orc with a gold ring on each neat little horn taps a slate of chalked wagers. "Odds on everything, friend. Odds on you, too, if you'd like to know how poor they are."
- "The house keeps a little. The house always keeps a little. Otherwise who would buy the chalk?"

### xg_healer

**Mother Lagg'virr** `lines`
- An old orc woman puts down her bucket, pushes her spectacles up into her hair and turns a glow of gold over her palm. "Hurt? Sit. Everyone who bleeds on this sand is mended, friend or foe. That is the old way."

### xg_smith

**Gruxx'tann** `lines`
- He is hitting a helmet with another helmet. "Which one is broken?" you ask. "The loser," says Gruxx'tann.
- "I mend plate. I mend mail. I do not mend leather." He looks at it, and looks at you, and sighs. "I mend leather."
- "On the sand, everyone is mended for nothing. That is people. Armour does not bleed, so armour pays."

### xg_champion

**The Red Tusk** `lines`
- The biggest orc you have ever seen leans both hands on a notched greataxe and grins round a red-capped tusk. "Not yet, little mage. Climb the ladder first. I only fight the ones worth remembering."
- "Every plate on me came off a champion. Dwarf, knight, a troll once. Mind you, the troll's still sore about it."

**The Red Tusk** `friend`
The Red Tusk claps a hand on your shoulder that nearly drives you into the mud. "Tusk-Friend! You beat my warband fair, and that has not happened since my tusks came in. Say the word and I walk with you, and bring my axe."

### xg_brawler

**A pit-brawler** `lines`
- He thumps his wrapped fists together. "Fists up, little mage! Or are you here to watch?"
- "Lost a tooth last bout. Won, though. Good trade."

### xg_gladiator

**A pit-warrior** `lines`
- A helmed orc swings a weighted net idly. "The net first, then the trident. You'll see. Everybody sees, eventually."

### xg_berserker

**A blood-berserker** `lines`
- She roars at nothing in particular, grins, and goes back to sharpening an axe on her bootheel.

### xg_bloodcaller

**A blood-caller** `lines`
- An old shaman with bones hung from his curling horns beats a slow rhythm on a spiral drum. "The old ways, wizard. Blood remembers what the Urth have forgotten."

## talk

**Mother Lagg'virr** `heals`
She presses moss and red ochre to every wound in your party, hums something old, and they close. "Go on. Bleed somewhere new."

**The Red Tusk** `joins`
He shoulders the greataxe and bellows something at the stands. Half the Wallow bellows back. "Tugg'rurr! The little mage is taking me for a walk!" The Pit-Mother bangs her staff once, which may be a blessing.

"Lead, then. When you find me someone worth a plate, point."

- ▸ `walk-with-me` 🪓 Walk with me
- ▸ `not-yet` Not yet
- ▸ `the-respect-ladder` 🪓 The respect ladder
- ▸ `see-the-card` 🎲 See the card
- ▸ `later` Later
- ▸ `boat-home` ⛵ The pit-boat to Gilden ({fare})

**Yuxx'pukk** `boat-short`
"Boat costs {fare}, little mage. You have not got {fare}. Win some, then sail." He grins with every tooth.

- ✦ `back-in-gilden` A night below deck among the losers; at dawn the pit-boat ties up at Gilden's quay
- ✦ `he-joins-you` The Red Tusk joins you
