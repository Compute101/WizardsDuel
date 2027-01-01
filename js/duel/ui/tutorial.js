// The tutorial's conversations.

const CHAR_COLORS_TUT = {
  eldrin: '#4af0ff',
  mal: '#ff4a6e',
  sylvara: '#44cc88',
  aurelia: '#ffcc44',
  gnash: '#dd8822',
  cinder: '#ff6600',
  skadi: '#88ddff',
  zakkit: '#aaff44',
  mary: '#f0d8a0',
  mordant: '#9944cc',
  ponder: '#9988cc',
  durin: '#b08040',
  weizan: '#aabbee',
  gretch: '#55aa33',
  valdris: '#8899cc',
  mirel: '#cc88ff',
  thessaly: '#ffdd88',
  korvath: '#cc6622',
  fizzwick: '#99cc44',
  nyxara: '#6633aa',
  daveron: '#b8283c',
  frederick: '#8a4dff',
  nerissa: '#2ec4d6'
};

const CHAR_NAMES_TUT = {
  eldrin: 'Eldrin',
  mal: 'Malachar',
  sylvara: 'Sylvara',
  aurelia: 'Aurelia',
  gnash: 'Gnash',
  cinder: 'Cinder',
  skadi: 'Skadi',
  zakkit: 'Zakkit',
  mary: 'Mary',
  mordant: 'Mordant',
  ponder: 'Ponder',
  durin: 'Durin',
  weizan: 'Weizan',
  gretch: 'Gretch',
  valdris: 'Valdris',
  mirel: 'Mirel',
  thessaly: 'Thessaly',
  korvath: 'Korvath',
  fizzwick: 'Fizzwick',
  nyxara: 'Nyxara',
  daveron: 'Daveron',
  frederick: 'Frederick',
  nerissa: 'Nerissa'
};

const CHAR_KEYS_TUT = [
  'eldrin',
  'mal',
  'sylvara',
  'aurelia',
  'gnash',
  'cinder',
  'skadi',
  'zakkit',
  'mary',
  'mordant',
  'ponder',
  'durin',
  'weizan',
  'gretch',
  'valdris',
  'mirel',
  'thessaly',
  'korvath',
  'fizzwick',
  'nyxara',
  'daveron',
  'frederick',
  'nerissa'
];

// Character guides describe each spell's effect and wheel sector rather than exact numbers,
// which live in characters.json and are shown on the wheel itself.
const TUTORIAL_TOPICS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'health-mana', label: 'Health & Mana' },
  { id: 'triangle', label: 'Strike · Ward · Dispel' },
  { id: 'wheel', label: 'The Wheel' },
  { id: 'enchant', label: 'Buffs & Curses' },
  { id: 'alphabet', label: 'The Alphabet' },
  { id: 'watching', label: 'Casting Rituals' },
  { id: 'difficulty', label: 'Difficulty' }
];

const TUTORIAL_CONVOS = {
  welcome: [
    {
      key: 'eldrin',
      text: 'Greetings, young mage. Welcome to the arena of wizards — a place where reading your rival matters as much as raw power.'
    },
    {
      key: 'sylvara',
      text: 'Every round, each wizard chooses a spell in secret. When everyone has chosen, the spells are revealed together — like turning over cards — and then they all play out.'
    },
    {
      key: 'ponder',
      text: "Use the topics above to learn how it works, then tap any portrait below to hear that wizard explain their own spells. I'm Ponder — come find me!"
    },
    { key: 'eldrin', text: 'Learn the rules, then learn your rivals. We are all here to help.' }
  ],
  'health-mana': [
    {
      key: 'eldrin',
      text: 'Every wizard has Health and Mana. When your HP reaches zero, the duel is over. HP differs between wizards — Gnash and Durin are hardy, Malachar and Fizzwick are fragile.'
    },
    {
      key: 'sylvara',
      text: 'Everyone starts with the same mana and gains more at the end of every round. There are no free attacks — every spell costs something.'
    },
    {
      key: 'skadi',
      text: "Short of mana? 🧘 Meditate instead of casting: you gain 3 extra mana that round. But you cast nothing, so if your rival strikes, it lands. You can't meditate two rounds in a row."
    },
    {
      key: 'ponder',
      text: 'Even the cheapest spell costs only a little, so you can always do something. The question is whether to spend big now or save for a stronger cast next round.'
    },
    {
      key: 'sylvara',
      text: "Watch your rival's mana bar! If they can't afford a big ward, they won't cast one. Reading their mana is half the game."
    }
  ],
  triangle: [
    {
      key: 'eldrin',
      text: 'There are three kinds of spell: ⚔️ Damage, 🛡️ Protection and ✨ Dispel. They work like rock, paper, scissors.'
    },
    {
      key: 'eldrin',
      text: "Protection beats Damage: a ward soaks up strikes, and it's raised before any damage lands — even in the same round. Strike into a ward and you've wasted your mana."
    },
    {
      key: 'ponder',
      text: 'Dispel beats Protection: dispels are cheap and tear through wards. Your rival spends a lot of mana on a ward, you break it for a little.'
    },
    {
      key: 'sylvara',
      text: "And Damage beats Dispel: if you dispel and your rival simply strikes, you've spent your round on nothing and taken the hit. Damage is also the surest way to win."
    },
    {
      key: 'eldrin',
      text: 'Each round resolves in that order — every Protection first, then every Dispel, then every Damage. So the trick is guessing what your rival will choose.'
    },
    {
      key: 'mal',
      text: 'With three or four of us, whoever deals the most damage to a wizard in the round they fall claims a bounty: HP and mana. Gang up on someone if you like — but your ally wants that kill as much as you do.'
    },
    {
      key: 'gnash',
      text: "Duel drag on too long? Normally it ends in a draw at the round limit. Pick SUDDEN DEATH in Options instead: from round 30 — round 20 with three or four of us — every round hits harder and brings more mana. Wards don't grow. Somebody falls soon."
    },
    {
      key: 'ponder',
      text: "Think they're all coming for you? Tap 🌀 Phase. Everything aimed at you that round misses, and you soak up the mana they spent on it. Catch two or more spells and your next spell is free — any ring! Guess wrong and you've lost your turn and 4 mana. Not in an Encounter, though: no hiding from soldiers."
    },
    {
      key: 'durin',
      text: "Fancy a fight that isn't a wizard? 🗡 Encounter, in the Duel menu, is Survival: ten waves of soldiers and archers, each harder than the last, and you alone. They cast nothing: every round they Attack, Guard or Grapple, so your wards won't stop a single blow. Keep Steelhide up, Guard the swordsmen, and strike the archers first: they're fragile, but their arrows fly straight past a Guard. Between waves you catch your breath: some HP and mana back, and your curses gone. How far can you get?"
    }
  ],
  wheel: [
    {
      key: 'ponder',
      text: 'Pick a category and a wheel appears. It has eight elements — Fire, Air, Lightning, Arcane, Water, Earth, Ice and Dark — and three rings. Each sits across the wheel from its opposite. In the middle sits a plain action anyone can take, wizard or not: Attack on the Damage wheel, Guard on Protection, Grapple on Dispel. They cost nothing.'
    },
    {
      key: 'ponder',
      text: "Tap closer to the edge for a stronger spell. The inner ring is cheap and weak, the outer ring is costly and powerful, and it's a longer casting ritual too. With more than one rival, an outer-ring strike hits every one of them."
    },
    {
      key: 'skadi',
      text: "The element matters. A ward resists every element but its opposite, across the wheel — Fire and Water, Air and Earth, Lightning and Ice, Arcane and Dark. Its opposite unravels it, and a dispel of the opposite does double. So ward in an element whose opposite your rival can't cast: some wizards are barred from whole elements."
    },
    {
      key: 'zakkit',
      text: "Every element carries an extra effect, yes-yes! Lightning burns your rival's mana, even through a ward. Air gusts right over skeletons and totems, and an Air ward may blow a spell aside. Water drenches them — the next Lightning bites harder, the next Fire fizzles — and a Water ward ebbs and flows instead of wearing away. Earth is plain magic: a conjured rock is still a spell. Zakkit hates rocks anyway."
    },
    {
      key: 'skadi',
      text: "The rest need a strong hit — middle ring or more — that reaches them. Ice frostbites: if they pick Damage next round, it's a coin flip whether it freezes and is lost. Dark fills them with dread: the same, for Protection."
    },
    {
      key: 'cinder',
      text: 'Fire sets them burning for a couple of rounds. Arcane unweaves their enchantments — a round off their newest buff, or off every buff from the outer ring. A buff with no timer frays instead, and unravels if it frays twice. Burns, frostbite and dread are curses: Cleanse Self clears them, the worst first.'
    },
    {
      key: 'eldrin',
      text: 'Summoned minions — skeletons, graveguard, a totem, a shark — are bodies on the field. Their master orders them each round, free: on guard they stand in front of him and take hits for him; on the attack they strike but shield no one. You can aim a strike, an Attack or a Grapple at one of them instead of their master.'
    },
    {
      key: 'eldrin',
      text: "A ward, in any element, stops magic, not blows: a fist, a blade or a skeleton's sword walks straight through it. Against blows, cast Steelhide. It soaks them until it's used up, for 1 mana a round, so save it for fighters and claws."
    },
    {
      key: 'weizan',
      text: 'Or Guard, in the middle of the Protection wheel. For one round you block blows and counter an Attack, though a Grapple gets through.'
    },
    {
      key: 'durin',
      text: 'A ward lasts until it runs out. It wears a little every round, and strikes, dispels and burns wear it more. Cast a new element over it for a second layer: while two stand, strikes wear it half as much.'
    },
    {
      key: 'eldrin',
      text: "Cast your ward's element again and it seals instead: a sealed ward stops wearing, and a dispel only breaks the seal. Once it's sealed, the same cast tops it up."
    },
    {
      key: 'mary',
      text: 'In a team duel, your wards, buffs and heals can go on a team-mate instead — after the ritual you choose who to protect. Summoned minions always serve whoever summoned them, though.'
    },
    {
      key: 'sylvara',
      text: "Every wizard has abilities of their own, and some everyone shares, like Steelhide and Cleanse. Each takes a sector of its wheel, outlined in gold, in place of that element's plain spell. Choose which in your 📖 spell book, outside a duel."
    }
  ],
  enchant: [
    {
      key: 'mary',
      text: 'Some wizards cast enchantments. Buffs — like Regen, War Paint or a skeleton servant — sit on the Protection wheel and last a while.'
    },
    {
      key: 'mordant',
      text: "Curses — like Silence, Plague or Agony — sit on the Dispel wheel. As well as their hex, every curse wears at the target's ward a little, like a weak dispel."
    },
    {
      key: 'ponder',
      text: 'Most buffs have no timer: they last until a Dispel strips them. The ones that pay out every round, and the short bursts, show their rounds left. A Dispel against a rival with no ward strips their newest buff — or all of them, from the outer ring. If they have a ward, the dispel hits the ward instead. Wards protect your buffs!'
    },
    {
      key: 'mary',
      text: "Cursed? Open the Dispel wheel and tap ✨ Cleanse, in the sector your spell book gave it: the inner ring clears 1 curse, the middle 2, the outer all of them, at that ring's Dispel cost. It always clears the worst first."
    },
    {
      key: 'sylvara',
      text: "Locks — like my Entangle or Skadi's Ice Lance — stop you choosing one category next round. They can't land two rounds in a row, so you'll always get a turn free."
    }
  ],
  alphabet: [
    {
      key: 'sylvara',
      text: 'Every casting ritual uses symbols from the Arcane Alphabet — twelve sacred glyphs that form the language of magic itself.'
    },
    {
      key: 'ponder',
      text: "The twelve glyphs are: ϟ Δ ∇ Ψ Ω ∞ ☽ ✸ ⊕ ⊗ θ Φ. Each element's ritual draws upon four of them."
    },
    {
      key: 'sylvara',
      text: 'Fire uses ϟ Δ ⊕ Ω, Air uses Δ ϟ ✸ Φ, Lightning uses Ψ ∇ ⊗ ✸, Water uses ∇ ∞ Ω Φ, Ice uses θ Φ ☽ ∞, Earth uses Δ ∇ Ψ ⊕, and Dark uses ☽ ⊗ ∇ Ω. The symbols have meaning — they are not random.'
    },
    {
      key: 'ponder',
      text: 'Arcane is special — it shares a glyph with the other elements, because Arcane is the force beneath all magic. That makes it the hardest set to memorise!'
    },
    {
      key: 'sylvara',
      text: 'Dispel also draws one glyph from each element: ∞, ⊕, ∇ and θ. A universal unbinding built from universal symbols.'
    }
  ],
  watching: [
    {
      key: 'ponder',
      text: 'Every spell needs a casting ritual. You get five seconds to watch the glyphs appear, then five seconds to tap them back in the same order.'
    },
    {
      key: 'sylvara',
      text: 'Ignore the faint noise glyphs. Your sequence glows brightly, with a small number showing its order.'
    },
    {
      key: 'ponder',
      text: 'The ring you chose sets the length: two glyphs on the inner ring, three on the middle, four on the outer. Bigger magic, harder ritual. Slip after tapping enough glyphs for a smaller ring and the spell still goes off at that ring.'
    },
    {
      key: 'eldrin',
      text: 'Wards use a different ritual: match the pairs of tiles after studying them face-up. On Normal and Hard there are more pairs and an odd rune with no partner (turning it is a mistake), and a shorter look at them. If it breaks after you have matched enough pairs for a smaller ring, the ward still goes up at that ring. Get the ritual wrong and the spell fizzles, costing you a little mana.'
    },
    {
      key: 'sylvara',
      text: "Your rival can't see your ritual — only the spell you chose, when the cards are revealed."
    }
  ],
  difficulty: [
    {
      key: 'ponder',
      text: 'Difficulty changes how the rituals behave. On Easy, each element always uses the same glyphs in the same order, so you can learn them by heart.'
    },
    {
      key: 'ponder',
      text: "On Easy and Normal, glyphs that don't belong to the spell are greyed out on the keyboard. On Normal the order is random every cast."
    },
    {
      key: 'ponder',
      text: 'On Hard, all twelve glyphs are active and the rituals are longer: four glyphs on the inner ring, five on the middle, seven on the outer, like remembering a telephone number. They come in groups with a pause between, and you get more time to watch and to tap.'
    },
    {
      key: 'ponder',
      text: "Listen as well as look: say the glyphs' names in your head. Good luck!"
    }
  ],
  eldrin: [
    {
      key: 'eldrin',
      text: 'I am Eldrin — the Stalwart. My Shield is the strongest ward of all. Endurance is my philosophy: I make you spend, and spend, until you have nothing left.'
    },
    {
      key: 'eldrin',
      text: 'My Shield takes the Arcane sector of my Protection wheel — a far larger ward than most wizards can raise.'
    },
    {
      key: 'eldrin',
      text: "Counter, in the Lightning sector, punishes anyone who strikes me, until it's dispelled. Ward, in the Ice sector, braces my Shield for a few rounds, so it stops wearing away. It makes me immune to curses too, and the next dispel thrown at me only breaks the Ward — my Shield stays up."
    },
    {
      key: 'eldrin',
      text: 'Dispels are my weakness. Keep a ward between your buffs and their unbinding, and I am very hard to wear down.'
    }
  ],
  mal: [
    {
      key: 'mal',
      text: 'Pain is power. Empower, in the Fire sector of my Protection wheel, makes my next strike hit far harder. Cast it, then make them pay.'
    },
    {
      key: 'mal',
      text: 'Blood Pact, in the Dark sector, costs no mana — only my blood. I trade health for mana instantly. Reckless? No. Efficient.'
    },
    {
      key: 'mal',
      text: 'Drain is my Dark strike. It heals me for part of the damage that gets through. Empower it and I take their health to keep my own.'
    },
    {
      key: 'mal',
      text: 'I have little HP, so I cannot trade hits carelessly. Strike first, strike hard, and never let up.'
    }
  ],
  sylvara: [
    {
      key: 'sylvara',
      text: "Hello! I'm Sylvara. I prefer patience and control over brute force — nature always wins in the end."
    },
    {
      key: 'sylvara',
      text: "Regen, in the Earth sector of my Protection wheel, heals me a little every round for several rounds. It's a buff, so keep a ward up to stop it being dispelled."
    },
    {
      key: 'sylvara',
      text: "Entangle sits on my Dispel wheel. It's a curse with a good chance to stop my rival choosing Damage next round — and like every curse, it wears at their ward too."
    },
    {
      key: 'sylvara',
      text: "Vine Whip sits in my Earth sector, but it's no spell once it lands — a real lash of vines, so a Guard stops it, not a ward, and the vines keep squeezing for a few rounds afterwards."
    }
  ],
  aurelia: [
    {
      key: 'aurelia',
      text: 'I see three moves ahead. Foresight, in the Lightning sector of my Protection wheel, makes the next hits against me do nothing at all — strikes, lingering burns and poisons, even minions. Two of them, or three from the outer ring.'
    },
    {
      key: 'aurelia',
      text: 'Time Drain is an Arcane curse on my Dispel wheel. My rival gains less mana each round for a while — and less from Meditate too. Stolen resources compound.'
    },
    {
      key: 'aurelia',
      text: 'Rewind takes my Arcane ward sector. It raises a ward and also gives back the HP I lost last round — the past undone, and the future guarded.'
    },
    {
      key: 'aurelia',
      text: 'I have already foreseen how this duel ends. I need only wait for you to arrive at the conclusion I have prepared.'
    }
  ],
  gnash: [
    {
      key: 'gnash',
      text: 'GNASH NOT WIZARD. Gnash warrior-mage! Gnash has lots of HP and very effective fists.'
    },
    {
      key: 'gnash',
      text: 'War Paint, Earth sector of Protection wheel — Gnash takes less damage, until someone dispels it. Frenzy, Fire sector — Gnash hits much harder for two rounds, but it hurts Gnash too.'
    },
    {
      key: 'gnash',
      text: "Savage Charge is Gnash's Earth strike — but it's Gnash, not magic, that hits you. Wards don't stop Gnash. Big smash, and it burns their mana. Magic tricks? HAH."
    },
    { key: 'gnash', text: 'Little mage thinks Gnash simple? Gnash simple but Gnash EFFECTIVE.' }
  ],
  cinder: [
    { key: 'cinder', text: 'You thought the heat would break me? I am the heat. I hit hard and I hit fast.' },
    {
      key: 'cinder',
      text: 'Fireball is my Fire strike — the damage is random. Sometimes barely a singe, sometimes the arena goes up. Never bet against fire.'
    },
    {
      key: 'cinder',
      text: 'Flame Shield is my Fire ward. Anyone who strikes it gets burned. You want to throw punches at me? Go ahead.'
    },
    {
      key: 'cinder',
      text: "Candle is a Fire curse on my Dispel wheel. While it burns, my rival takes fire damage whenever they raise a ward or meditate. Suddenly the safe moves aren't safe."
    }
  ],
  skadi: [
    { key: 'skadi', text: 'Patience. The cold does not rush. I let the fight come to me.' },
    {
      key: 'skadi',
      text: "Ice Lance is my Ice strike — strong enough to chill whoever it reaches, so they can't strike back next round."
    },
    {
      key: 'skadi',
      text: 'Frost Armor, in the Ice sector of my Protection wheel, cuts the damage I take and hurts anyone who strikes me.'
    },
    {
      key: 'skadi',
      text: 'Blizzard is my Ice curse. Damage every round and a steady drain on their mana. By the end they have no mana and no hope.'
    }
  ],
  zakkit: [
    {
      key: 'zakkit',
      text: 'Zakkit won before you cast-cast your first spell, yes-yes! You just did not know it.'
    },
    {
      key: 'zakkit',
      text: 'Warp-Charge, in the Lightning sector of my Protection wheel, fills my next Lightning strike with warp-power. Much-much more power!'
    },
    {
      key: 'zakkit',
      text: 'Warp Lightning is my Lightning strike. It burns mana like all lightning, and it may leap-jump for extra damage. Green and crackly, yes!'
    },
    {
      key: 'zakkit',
      text: "Warpstone Curse is my Lightning curse — my rival takes extra damage from every strike for a few rounds. Then Zakkit's sums are very, very favourable. Yes-yes."
    }
  ],
  mary: [
    {
      key: 'mary',
      text: 'I am a healer first, a combatant second. I endure and outlast through faith and restoration.'
    },
    { key: 'mary', text: 'Heal, in the Arcane sector of my Protection wheel, restores HP at once.' },
    {
      key: 'mary',
      text: 'Purge takes the Arcane sector of my Dispel wheel. It removes every curse on me and heals me a little. Hex me all you like.'
    },
    { key: 'mary', text: "Radiant is my Arcane strike. It burns my rival's mana as the light strikes them." }
  ],
  mordant: [
    {
      key: 'mordant',
      text: 'Do not think of me as aggressive. I am patient. Half my Dispel wheel is curses — and every one of them wears at your ward too.'
    },
    {
      key: 'mordant',
      text: 'Agony is Dark: it bites every round, hardest at first — a ward takes the pain, and only a Meditate escapes it. Silence is Arcane: your spells may simply fail.'
    },
    {
      key: 'mordant',
      text: 'Corruption is Earth magic: the rot slows the mana you gain each round, and it spoils a Meditate — under Corruption, even meditating feeds my Agony. Starve them, and watch their options narrow to nothing.'
    },
    {
      key: 'mordant',
      text: 'Cleanse Self is the answer to me. Make them spend their rounds cleansing instead of striking. The hex is already written.'
    }
  ],
  ponder: [
    {
      key: 'ponder',
      text: "Hi! I'm Ponder — yes, the apprentice. My spells are all about misdirection and stealing mana."
    },
    {
      key: 'ponder',
      text: "Vanish, in the Arcane sector of my Protection wheel, makes every strike miss me entirely for two rounds — three from the outer ring — even a skeleton's or a blade's, and no curse can find me. But I can't strike from hiding: pick Damage and I'm revealed that round. Blink, in the Lightning sector, gives me a chance to dodge every strike for a few rounds, behind a light ward. Want to hit me while I'm Vanished? Dispel it first — but the Vanish takes that whole dispel, so my ward stays up."
    },
    {
      key: 'ponder',
      text: "Mana Siphon takes the Arcane sector of my Dispel wheel. It's quick: I steal mana as the round begins, before my rival pays for their spell — if they can't afford it any more, it fails!"
    },
    {
      key: 'ponder',
      text: "By the time they catch me, I've drained their mana and they can't afford to finish the job. Surprise!"
    }
  ],
  durin: [
    {
      key: 'durin',
      text: 'I am Durin. I have more HP than anyone in the arena. When spells come, they barely scratch me.'
    },
    {
      key: 'durin',
      text: "Bedrock, in my Earth sector, is a ward that never wears away — like the mountain, it only comes down if you break it. My Stonehide is a dwarf's Steelhide, twice as sturdy against blows. Stonesoul, in the Arcane sector, cuts the blows I take — and I'll never touch Lightning, so warding in Lightning against me is safe."
    },
    { key: 'durin', text: 'Rockfall is my Earth strike — a heavy one, with a long ritual.' },
    { key: 'durin', text: 'I am slow. I am deliberate. And when I am ready... the mountain falls.' }
  ],
  weizan: [
    { key: 'weizan', text: 'I am Weizan. I build up blades one by one, then release them all at once.' },
    {
      key: 'weizan',
      text: 'Conjure Blade, in the Earth sector of my Protection wheel, summons a blade that strikes my rival every round — steel, so only a Guard stops it. Up to three can orbit me.'
    },
    {
      key: 'weizan',
      text: 'Bladestorm is my Earth strike. It launches every blade — real steel — at once — the more I have, the harder it hits. Iron Patience, in the Arcane sector, cuts the damage I take while I build.'
    },
    {
      key: 'weizan',
      text: 'My blades are buffs, so a Dispel can strip them. Keep a ward up while you build the storm.'
    }
  ],
  gretch: [
    {
      key: 'gretch',
      text: 'Heh. Come closer. My kit is about poison and drain — I infect you, starve you, and keep myself alive while you rot.'
    },
    {
      key: 'gretch',
      text: "Plague is a Dark curse — damage every round for a while. Maggot Cloud is an Earth curse — it drains mana now and slows your mana for a couple of rounds. Meditating won't save you."
    },
    {
      key: 'gretch',
      text: "Bone Totem, in the Dark sector of my Protection wheel, plants a totem that heals me every round. It's bone and wood, not an enchantment — Dispels can't touch it. It always stands guard in front of me, braced, and soaks hits until someone smashes it — or aims a strike straight at it."
    },
    {
      key: 'gretch',
      text: 'Not elegant. Not subtle. Just results. Plague them, drain them, totem up, and let time finish the job.'
    }
  ],
  valdris: [
    {
      key: 'valdris',
      text: 'I am Valdris, the Undying. I do not fight alone — the dead stand between you and me.'
    },
    {
      key: 'valdris',
      text: "Raise Dead, in the Dark sector of my Protection wheel, raises three skeletons — up to five at once. Under the action buttons I give them their orders, free: on guard they stand in front of me and take your blows — braced, so it takes twice the damage to cut one down — and on the attack every one strikes you each round. Dispels can't touch them, but you can aim a strike at one."
    },
    {
      key: 'valdris',
      text: 'Necrotic Drain is my Dark strike — it heals me for part of the damage dealt. Soul Tithe, on my Dispel wheel, curses you: each skeleton you kill costs you mana.'
    },
    {
      key: 'valdris',
      text: 'Cut through my dead, and you may yet reach me. Leave them standing, and they will grind you to dust.'
    }
  ],
  mirel: [
    {
      key: 'mirel',
      text: 'Nothing you see is real. I am Mirel. Simulacrum, in the Arcane sector of my Protection wheel, creates a copy of me that strikes my rival every round until it fades, three rounds on. I can have two.'
    },
    {
      key: 'mirel',
      text: 'Bewitch is my Arcane curse. The next strike my rival makes rebounds onto themselves. Every attack becomes a gamble.'
    },
    { key: 'mirel', text: "Feint is my Arcane strike. It burns my rival's mana as it lands." },
    {
      key: 'mirel',
      text: 'My simulacra can be dispelled — that is the counterplay. So I keep a ward up, and let my copies do the work.'
    }
  ],
  thessaly: [
    {
      key: 'thessaly',
      text: "I don't fight you. I rearrange the battlefield until you can no longer fight me effectively."
    },
    {
      key: 'thessaly',
      text: 'Enthral is my Arcane curse. I secretly call your next move — Damage, Protection or Dispel. Choose what I called and your spell is lost, its mana mine. Choose otherwise and I misread you. Nobody cleanses it in time: it springs the moment you cast.'
    },
    {
      key: 'thessaly',
      text: "Spellbind is my Dark curse — whatever you cast most often costs more for a while. Lean on one move and I'll make you pay for it."
    },
    {
      key: 'thessaly',
      text: 'Arcane Weave, in the Arcane sector of my Protection wheel, raises a light ward, then empowers my next few strikes and makes each one burn your mana.'
    },
    {
      key: 'thessaly',
      text: "And I never come alone. Two bodyguards stand at my side from the first round. Set them to guard me and they take the blows meant for me; set them to attack and they earn their wages. I don't hire more, so spend them wisely."
    },
    { key: 'thessaly', text: "By the time you understand what I've done, you've already run out of answers." }
  ],
  korvath: [
    {
      key: 'korvath',
      text: 'My ancestors bonded with dragons before your kingdom had a name. I am built to outlast you — and to end you, once, when it matters most.'
    },
    {
      key: 'korvath',
      text: 'Dragon Scales, in the Fire sector of my Protection wheel, cuts the damage I take and burns anyone who strikes me.'
    },
    {
      key: 'korvath',
      text: 'Wyrmfire Breath is my Fire strike — it leaves my rival burning for a couple of rounds.'
    },
    {
      key: 'korvath',
      text: "Ancient Wrath takes my Earth strike sector — claws and bulk, not magic, so a ward won't stop it — an enormous blow I can only call on once per duel. Make it count."
    }
  ],
  fizzwick: [
    {
      key: 'fizzwick',
      text: "Heh — a satchel full of things that probably shouldn't mix. Sometimes I'm not sure what they'll do until it's too late."
    },
    {
      key: 'fizzwick',
      text: "Caustic Bomb is my Dark strike. If it gets through to them, the poison is in their blood — and poison's no spell, so it seeps straight past any ward they raise after. Unstable Concoction is my Arcane strike — completely random damage. Could be a dud. Could end the fight."
    },
    {
      key: 'fizzwick',
      text: "Volatile Tonic, in the Earth sector of my Protection wheel, knows what I need: when I'm badly hurt it heals me, and otherwise it empowers my next strike."
    },
    { key: 'fizzwick', text: 'Most duellists plan for consistency. I bring chaos in a bottle.' }
  ],
  daveron: [
    {
      key: 'daveron',
      text: 'I am Daveron. I do not need a horde — only a few who were the finest in life, and are finer still in death.'
    },
    {
      key: 'daveron',
      text: "Raise Graveguard, in the Dark sector of my Protection wheel, raises one armoured graveguard — up to three at once. On guard, each stands braced in front of me and soaks a great deal of damage; on the attack, each strikes you every round. Dispels can't touch them, though you may aim a strike at one. A stronger cast raises a tougher guard."
    },
    {
      key: 'daveron',
      text: "Vanhal's Danse Macabre, in the Arcane sector, sets my dead dancing: for a few rounds every skeleton strikes harder. It needs a skeleton standing, and it is a buff, so a Dispel can stop the music."
    },
    {
      key: 'daveron',
      text: "Curse of the Years is my Dark curse. Time falls on you all at once: you take damage whatever you do, and unlike Agony, even Meditating won't escape it. Only a Cleanse will."
    }
  ],
  frederick: [
    {
      key: 'frederick',
      text: 'I am Frederick the Black, and I have run out of patience for every one of you. Stand still. This will be loud.'
    },
    {
      key: 'frederick',
      text: 'Doom Bolt is my Dark strike — cheap, quick, and a small blast: part of it rolls around your ward and finds you anyway.'
    },
    {
      key: 'frederick',
      text: 'Blue Fire is my Fire strike. It costs me dearly and I do not care. It hits hard, and its blast is far bigger — a ward will barely slow it.'
    },
    {
      key: 'frederick',
      text: 'Infernal Gate, in the Fire sector of my Protection wheel, is my way out. I step through, and whatever you threw at me finds nothing. Then I step out behind you, wreathed in Infernal Mantle — and my next strike goes straight through your ward. Dispel it if you can.'
    }
  ],
  nerissa: [
    {
      key: 'nerissa',
      text: 'I am Nerissa of the Deep, and this is Fathom. He swims wherever I go — even through the air. Mind your fingers.'
    },
    {
      key: 'nerissa',
      text: "Summon Fathom, in the Water sector of my Protection wheel, calls him to me. On guard he circles me and takes the hits meant for me; on the attack he bites you every round. I choose, every round, for free. Dispels can't touch him — but steel or a well-aimed spell will drive him off."
    },
    {
      key: 'nerissa',
      text: "Blood in the Water is my Water strike: Fathom darts across and bites. It's teeth, not magic, so a ward won't stop it — and you'll keep bleeding for a round or two."
    },
    {
      key: 'nerissa',
      text: "Undertow is my Water curse. It drags you under, and often you can't raise any Protection next round. That's when Fathom feeds."
    }
  ],
  nyxara: [
    { key: 'nyxara', text: "My magic doesn't care how strong you are — only how much of you is left." },
    {
      key: 'nyxara',
      text: 'Singularity is my Dark curse — a rift that collapses over three rounds, hurting more each time.'
    },
    {
      key: 'nyxara',
      text: 'Gravity Well is my Dark strike, and Event Horizon is my Arcane strike. Both tear away a share of your current HP — the fuller you are, the more they take. Event Horizon hurts me too.'
    },
    { key: 'nyxara', text: "So don't stay healthy for long. Either way, I win." }
  ]
};

let activeTutTopic = 'welcome';

function buildTutorialUI() {
  const topicBar = document.getElementById('tut-topic-bar');
  topicBar.innerHTML = '';
  TUTORIAL_TOPICS.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'tut-topic-btn' + (t.id === activeTutTopic ? ' active' : '');
    btn.textContent = t.label;
    btn.dataset.topic = t.id;
    btn.addEventListener('click', () => setTutTopic(t.id));
    topicBar.appendChild(btn);
  });

  const charBar = document.getElementById('tut-char-bar');
  charBar.innerHTML = '';
  CHAR_KEYS_TUT.forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'tut-char-btn' + (key === activeTutTopic ? ' active' : '');
    btn.dataset.topic = key;
    const col = CHAR_COLORS_TUT[key];
    const name = CHAR_NAMES_TUT[key];
    const img = document.createElement('img');
    img.src = 'portraits/small/' + key + '.jpg';
    img.alt = name;
    img.style.borderColor = key === activeTutTopic ? col : 'rgba(201,168,76,0.3)';
    const lbl = document.createElement('span');
    lbl.className = 'tut-char-name';
    lbl.style.color = col;
    lbl.textContent = name;
    btn.appendChild(img);
    btn.appendChild(lbl);
    btn.addEventListener('click', () => setTutTopic(key));
    charBar.appendChild(btn);
  });

  renderTutConvo();
}

function setTutTopic(id) {
  activeTutTopic = id;
  document.querySelectorAll('.tut-topic-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.topic === id);
  });
  document.querySelectorAll('.tut-char-btn').forEach(btn => {
    const isActive = btn.dataset.topic === id;
    btn.classList.toggle('active', isActive);
    const img = btn.querySelector('img');
    if (img) img.style.borderColor = isActive ? CHAR_COLORS_TUT[id] : 'rgba(201,168,76,0.3)';
  });
  renderTutConvo();
}

function renderTutConvo() {
  const convo = document.getElementById('tut-convo');
  const msgs = TUTORIAL_CONVOS[activeTutTopic] || [];
  convo.innerHTML = '';
  msgs.forEach((msg, i) => {
    const col = CHAR_COLORS_TUT[msg.key] || '#f0cc6a';
    const name = CHAR_NAMES_TUT[msg.key] || msg.key;
    const div = document.createElement('div');
    div.className = 'tut-msg';
    div.style.animationDelay = i * 0.06 + 's';
    const portrait = document.createElement('img');
    portrait.className = 'tut-msg-portrait';
    portrait.src = 'portraits/small/' + msg.key + '.jpg';
    portrait.alt = name;
    portrait.style.borderColor = col;
    const bubble = document.createElement('div');
    bubble.className = 'tut-bubble';
    const speaker = document.createElement('div');
    speaker.className = 'tut-speaker';
    speaker.style.color = col;
    speaker.textContent = name;
    const text = document.createElement('div');
    text.className = 'tut-text';
    text.textContent = msg.text;
    bubble.appendChild(speaker);
    bubble.appendChild(text);
    div.appendChild(portrait);
    div.appendChild(bubble);
    convo.appendChild(div);
  });
  convo.scrollTop = 0;
}

// Opening and closing the tutorial
function wireTutorial() {
  document.getElementById('btn-tutorial').addEventListener('click', () => {
    document.getElementById('tutorial-modal').classList.add('active');
    buildTutorialUI();
  });
  document.getElementById('btn-closetutorial').addEventListener('click', () => {
    document.getElementById('tutorial-modal').classList.remove('active');
  });
}
