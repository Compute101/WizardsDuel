// Your party on the map (docs/companions-design.md, step 2): what your companions say when you talk to them.
// js/explore.js draws them following you and calls ExploreParty.talk(ally, ctx) when you tap one (or 💬 in the
// satchel). A companion says, in order: how they are if Wounded, else a word on the last big thing you did that
// they haven't spoken of yet (a deed, noted by explore.js: graduating, a crew broken, the Moriquende's ending,
// the Delve's name, Ashgrove), else a line about where you are (by place kind, placeKind). Hirelings (gleaners,
// the lent badger) have a few lines of their own. {name} is your wizard's name, {me} the speaker's.
// Companion-to-companion banter (step 7) and regard (step 6) are in js/companion_talk.js.
(function () {
  // what sort of place a map is: a room counts as its map, except the inns and taverns
  const KIND_OF = {
    wrenford: 'wrenford',
    hollowmere: 'hollowmere',
    corvanthe_road: 'road',
    inn_eynham: 'road',
    inn_lantern: 'road',
    inn_copperhythe: 'road',
    inn_chepstead: 'road',
    cindergate: 'ruins',
    heights: 'ruins',
    spirewatch: 'ruins',
    collegium: 'ruins',
    drowned_quarter: 'drowned',
    quarry_ward: 'ruins',
    frostmarket: 'ruins',
    gloamside: 'ruins',
    crucible: 'wound',
    drift: 'wound',
    conductory: 'wound',
    old_schools: 'wound',
    sunken_harbour: 'drowned',
    deep_cut: 'wound',
    winter_fair: 'wound',
    necropolis: 'wound',
    elfhome: 'elfhome',
    gilden: 'gilden',
    anvilmoot: 'anvilmoot'
  };
  const TAVERNS = ['tavern', 'inn', 'wrenInn', 'wayInn', 'safehouse'];
  // where a kind with no lines of its own falls back to
  const FALLBACK = { drowned: 'ruins', wound: 'ruins', tavern: 'any', road: 'any' };
  function placeKind(map) {
    if (!map) return 'any';
    if (map.interior && TAVERNS.includes(map.type)) return 'tavern';
    const id = String(map.id || '')
      .replace(/^room:/, '')
      .split(/[#/]/)[0];
    if (KIND_OF[id]) return KIND_OF[id];
    if (/^(tusk_|hallow_|spine_)/.test(id)) return 'march';
    return 'any';
  }

  // ── the companions' lines ──
  const LINES = {
    sylvara: {
      wounded: [
        'I have been cut down before, {name}. The wood taught me to grow back slowly. Let me sleep a night first.',
        'Not today. Even an old oak leans after a storm. Find us a bed, and I will stand beside you tomorrow.'
      ],
      any: [
        'You walk as if the ground owed you something. It does not. Walk lighter, and it will tell you more.',
        'Six hundred years, and the world still finds new ways to surprise me. Mostly unpleasant ones.',
        'Listen. No, not to me. To the birds. When they stop, so should we.'
      ],
      wrenford: [
        'Your scholars are like young saplings: they grow fast and think it is wisdom.',
        'They planted their gardens in rows here. Rows! As if the green would ever agree to stand in line.',
        'I studied here once, before there was a here. It was a river crossing and a heron.'
      ],
      hollowmere: [
        'This town eats too fast. Ore in, coin out, and nobody looking up from either.',
        'The willows on the far bank are dying. The river carries something from the east that they do not like.'
      ],
      road: [
        'Roads are wounds that people keep open on purpose.',
        'A hare crossed us three times this morning. In my people’s telling, that means nothing at all. I simply liked the hare.'
      ],
      ruins: [
        'Nothing grows here that should. Even the moss is the wrong colour.',
        'The city screams very quietly, {name}. Can you not hear it? No. Good. It is not a thing to hear twice.',
        'Your kind built this to last a thousand years. It lasted a morning. Remember that, next time you build.'
      ],
      wound: [
        'Stay close. This close to the Wound, the land forgets which way is up.',
        'Every tree I have ever loved would wither here. I am trying very hard not to.'
      ],
      drowned: ['The water here is not water any more. Do not drink it, and do not let it touch your staff.'],
      elfhome: [
        'Home. The Heart Tree has grown a hand’s breadth since I left. Do not tell it I noticed.',
        'Olwen will say I look tired. Olwen has said I look tired for three centuries.'
      ],
      gilden: [
        'So many ships. Every one of them was a forest once.',
        'They weigh everything here, even promises. Especially promises.'
      ],
      anvilmoot: [
        'Dwarves. They love stone the way I love trees, and neither of us will ever say so to the other.',
        'The badgers here are better kept than most kings I have met.'
      ],
      tavern: [
        'Elves do not drink ale. This elf, however, is prepared to make an exception.',
        'Too many walls and not enough sky. Still, the fire is honest.'
      ],
      march: ['This is not our war, {name}. I will not pretend it is, and neither should you.']
    },
    durin: {
      wounded: [
        'Knocked flat, aye. Stone does that too, and it’s none the worse after a night. Neither am I. Bed, wizard.',
        'Don’t fuss. A dwarf mends like granite: slow and certain. Find us a bed and I’ll be swinging again by morning.'
      ],
      any: [
        'Keep your eyes on the ground. Rock tells you everything, if you’ve the patience to read it.',
        'You cast like a quarryman swings: too wide. Close it up.',
        'My grandmother used to say the mountain remembers every footstep. She also said a lot about ale.'
      ],
      wrenford: [
        'Pretty town. Soft stone, mind. Honey-coloured stuff that weeps in the rain. Wouldn’t hold a stair.',
        'All these books and not one of them knows how to cut a pillar.',
        'The scholars keep asking me about runes. I keep telling them: you don’t learn runes, you earn them.'
      ],
      hollowmere: [
        'Torvi’s stall’s here. Best tongs this side of the Anvilfells, and she knows it.',
        'Ore Road town. Everyone here’s selling something they didn’t dig themselves.'
      ],
      road: [
        'Flat roads make for soft legs. Give me a mountain path any day.',
        'If we’re stopping, stop by an inn. A dwarf can walk all day on ale. Water, less so.'
      ],
      ruins: [
        'Look at the masonry. Good work, once. Shame what was done to it.',
        'Those cracks run deeper than the cellars. Mind your feet.',
        'Stonewakes would love it here. Everything’s broken open.'
      ],
      wound: [
        'The rock here hums. Wrong note. I’d not dig a hole in this for all the heartsilver under the Greyhorn.',
        'Stay off the edges. Whatever’s down there isn’t stone.'
      ],
      elfhome: [
        'Trees. Very big trees. I’ll be glad to see a ceiling again.',
        'The elves keep offering me salad. I keep refusing politely. I’m running out of politely.'
      ],
      gilden: [
        'They pay for our ore in paper here. Paper! You can’t hit anything with paper.',
        'Every merchant in Gilden counts the coins twice. In Stonedeep we count them once and trust the scales.'
      ],
      anvilmoot: [
        'The Great Gate. My great-great-grandsire helped hang that door, so he always said. So did everyone else’s.',
        'Smell that? Coal smoke and badger. Home, near enough.'
      ],
      tavern: [
        'Now this is a proper room. Fire, a roof and a barrel.',
        'Your round, wizard. I paid last time. I always paid last time.'
      ],
      march: ['Soldiers. I’ve no quarrel with the orcs, and I’ll not pretend otherwise.']
    },
    partner: {
      wounded: [
        'Ow. Right. That one landed. I’m fine, I just can’t lift my arm. Bed first, heroics after.',
        'Don’t look at me like that, {name}. I’ve been hit harder by my mum with a ladle. Give me a night.'
      ],
      any: [
        'You ever notice how the quiet bits are the worst? Give me a fight I can see coming.',
        'I keep thinking about the lectures. Not the content. The benches. I miss benches.',
        'If you want me to stop talking, just say. Nobody ever has. Nobody ever does.'
      ],
      wrenford: [
        'Feels odd walking about here without an essay due. Good odd.',
        'Mr Quill still gives me a look in the library. I returned that book. Eventually.',
        'I could murder a pie from the Covered Market. Just saying. In case you were going that way.'
      ],
      hollowmere: [
        'We used to sell spill here, my family. Widow Coyle’s prices are a crime, but Orme’s are worse.',
        'This is where the gleaners stock up before the Road. Rope, lamp oil, prayers.'
      ],
      road: [
        'I grew up on this road. Well, on one like it. Every milestone, Mum would say: one more, love, one more.',
        'Keep an eye on the hedges. Bandits like a hedge.'
      ],
      ruins: [
        'I’ve walked these streets since I was twelve. You never get used to it. You just stop flinching.',
        'Look, that shop sign. My dad used to buy nails there, before. That’s the sort of thing that gets you.',
        'Echoes don’t know what they were. That’s the bit I can’t stand.'
      ],
      wound: [
        'This is further in than I’ve ever been. Further than I wanted to be.',
        'Clem would have studied this. The Wound, I mean. She’d have had notes.'
      ],
      drowned: [
        'Clem’s here somewhere. My sister. Don’t, {name}. I know. I just need to say it out loud.',
        'She was a first-year. Water, like me. Every puddle here, I look twice.'
      ],
      elfhome: [
        'The elves keep calling me young. I’m nineteen! That’s practically ancient in Wrenford.',
        'It’s so quiet here you can hear your own thoughts. I don’t like my own thoughts that much.'
      ],
      gilden: [
        'Gilden! I’ve always wanted to see the ships. They’re bigger than I thought. Everything’s bigger than I thought.',
        'Mind your purse. Not because of thieves. Because of the shops.'
      ],
      anvilmoot: ['Badgers you can ride. If my brothers could see me now.'],
      tavern: [
        'Winks? Go on. One game. I’ll let you win. I won’t, but I’ll say I will.',
        'Best thing about an inn: someone else does the cooking.'
      ],
      march: ['None of these people asked for this. I know how that feels.']
    },
    thessaly: {
      wounded: [
        'Don’t. I can see my own blood, thank you. Find an inn with clean sheets, and put the room on my account. I have no account. Put it on yours.',
        'A Vellacourt does not fall over. A Vellacourt sits down with great dignity and stays sat until morning.'
      ],
      any: [
        'Everything has a price, {name}. The trick is to find out what it is before the seller does.',
        'You keep your purse on the left. So does every cutpurse’s favourite customer.',
        'I don’t trust people. I trust what they want. It’s far more reliable.',
        'Seven years I stood at that gate. You’d be surprised how much a city tells a woman it thinks has nothing left.'
      ],
      wrenford: [
        'Scholars. They spend their lives finding out what things are worth, and never once ask the price.',
        'A whole town that runs on credit and tea. Gilden would eat it in a week.',
        'There’s a boy here called Ponder. If you see him, keep him talking. I’ll do the rest.'
      ],
      hollowmere: [
        'Orme’s here, Ashcombe’s factor. He buys spill at five and sells it in Gilden at nine. I taught him that.',
        'Every cart on the Ore Road stops here. Watch what they carry, and you know what Gilden will want next month.'
      ],
      road: [
        'My father rode this road with forty wagons. I have one wizard and a pair of good boots. It’s a start.',
        'Highwaymen are only merchants who skipped the paperwork.'
      ],
      ruins: [
        'Corvanthe was the richest city in Albra. Look what it bought.',
        'Someone owned every one of these houses. Somewhere there’s a ledger with all their names in it.',
        'The gleaners call it spill. In Gilden we call it the only thing worth more than gold this year.'
      ],
      wound: [
        'I have stood in front of the three great houses and not blinked. This is worse. Keep walking.',
        'There’s no price on this. I’ve tried. That’s what frightens me.'
      ],
      drowned: [
        'A drowned harbour. My father’s ships went down on a calm night, too. Don’t look at me like that.',
        'Water keeps what it takes. Somewhere under all this, so does the Narrows.'
      ],
      elfhome: [
        'The elves own nothing and want nothing. I can’t do business with them, and I can’t stop admiring it.',
        'Not a coin in the whole wood. I keep reaching for my purse out of habit.'
      ],
      gilden: [
        'Home. Smell that? Tar, fish and other people’s money.',
        'Ashcombe’s bravos are watching us. Wave. It annoys them.',
        'That counting-house used to be ours. So did that one. And that one. I keep a list.'
      ],
      anvilmoot: [
        'Dwarves keep their accounts in stone. I like a people who mean it.',
        'The Thane’s ore buys half of Gilden’s ships. He could buy the other half if anyone told him.'
      ],
      tavern: [
        'The wine here is a crime. I’ll have two.',
        'Listen to the next table, not ours. That’s how a Vellacourt drinks.'
      ],
      march: ['Wars are bad for trade, {name}. Unless you sell the swords. Someone always sells the swords.']
    },
    // the Front Lines' companions (step 5): each act's ending decides who walks on with you
    fl_speaker: {
      wounded: [
        'The ancestors say I should lie down. For once I agree with them.',
        'I am only bruised in the body, {name}. Give me a night by a fire and I will sing the rest of it out.'
      ],
      any: [
        'Urzog says a Spirit-Speaker listens more than she talks. I am still learning the first half.',
        'Every field has a name, every stone in a wall. Do you know the name of anything here? You should ask.',
        'You fight like someone who was taught in a room. That is not an insult. Mostly.'
      ],
      march: [
        'This was Hollin land when my grandmother was young. It will be again. The furrows remember.',
        'The pigs will be in the beech-mast now. I miss the noise of them.'
      ]
    },
    fl_warden: {
      wounded: [
        'A scratch. The steel took the worst of it, and the bear the rest. One night.',
        'Hollin wardens do not fall. We sit down heavily. Let me sit.'
      ],
      any: [
        'I am the truce’s witness. If you break it, I am to tell Hollin first and kill you second. I would rather not.',
        'Your soldiers polish their brass. We polish our steel. One of those keeps you alive.',
        'Walk where I walk. I have walked this country since I could stand.'
      ],
      march: ['The Greywater is low this year. Old wardens say that means a hard winter, and harder men.']
    },
    mal: {
      wounded: [
        'A setback. Note it, Captain, and do not note it to anyone else.',
        'I’ve bled worse for less. Find me a cot and I will be insufferable again by morning.'
      ],
      any: [
        'The Dominion rewards results. Keep giving it results, and keep me where I can see them.',
        'Pity is a luxury, Captain. I gave it up when I took the brass, and I’ve slept better since.',
        'You hesitate before you strike. Learn not to, or learn to hide it.'
      ],
      march: ['Every yard of this mud was paid for. Remember the price; the Prefecture won’t.']
    },
    frederick: {
      wounded: [
        'Don’t look at me like that. Fetch the surgeon, and then look away.',
        'Pain is instructive. I am being instructed. Leave me to it till morning.'
      ],
      any: [
        'The Creed is a ladder, and Sallow stands on a low rung and calls it the summit. I mean to see the top.',
        'Power isn’t given, Captain. It is taken, from people who thought they had it.',
        'You have a talent the Dominion wastes on errands. So did I, once.'
      ],
      march: ['Smell that? Burnt fields, and opportunity.']
    },
    fl_staffmaker: {
      wounded: [
        'Old bones, Captain. They take a night to knit and a week to stop complaining.',
        'I’ve had worse from a slipped chisel. Let me rest.'
      ],
      any: [
        'Every silence staff I made has a flaw I put in it on purpose, at the grip. Nobody ever looked.',
        'Wire, ash-wood, a wizard’s own fear wound into the core. That’s all a silence staff is. Fear, stored.',
        'My initials are on eleven hundred of them. I mean to see every one of them broken.'
      ],
      march: [
        'I came through here in a cart once, in chains, looking at my own hands. They were the only thing they wanted.'
      ]
    },
    fl_hedgewitch: {
      wounded: [
        'Physician, heal thyself, they say. I will, love. Tomorrow.',
        'Fetch me willow bark if you see any, and leave me be till morning.'
      ],
      any: [
        'Nettle got her gift from me, and her temper from her father. I’d have you meet her, if she were safe to meet.',
        'Hedge-witches don’t do grand. We do fevers and broken arms and cows that won’t calve. It adds up.',
        'There’s yarrow on that bank. Never walk past yarrow.'
      ],
      march: ['They’d burn me in Stillmark for knowing what I know. They’d burn half of us. Keep walking.']
    },
    fl_corra: {
      wounded: [
        'The mountain says I am a fool. It is right. One night, and I will be a fool on my feet.',
        'Leave me. Not far. Somewhere with a wall at my back.'
      ],
      any: [
        'Don’t step there. No, there is fine. That was a joke. Don’t step there either.',
        'Surface folk talk so loud. The stone must hear every word you say up here.',
        'The deep halls are quiet in a way you would not understand. This is very noisy quiet.'
      ],
      march: ['Too much sky. Too much of it, everywhere.']
    },
    fl_sergeant: {
      wounded: [
        'I’ll live, Captain. Just. Wake me when there’s food.',
        'Took one for you there. You owe me a pint, and a night off.'
      ],
      any: [
        'The squad sends its regards. Well. The squad sends its complaints, and I’m calling them regards.',
        'I was a carter before they drafted me. I’d still rather be a carter. You’re all right, though.',
        'Watch your left, Captain. You always forget your left.'
      ],
      march: ['Same mud, different year. I’m starting to know it by its first name.']
    }
  };

  // what each companion says about the last big thing you did (deeds noted by js/explore.js). Only deeds
  // that can come after they join: Sylvara joins at the forest's song ending and Durin at a Hold of Renown,
  // both after Finals, so neither speaks of graduating or of Ashgrove; Wil / Nell join at Ashgrove.
  const DEEDS = {
    sylvara: {
      crew: 'You broke that crew. I hope you left them their lives. Lives grow back; trust does not.',
      forest_song:
        'You kept the watch, {name}, and the wood sang for it. I have not heard it sing like that in a hundred years. Thank you.',
      mine_2:
        'Durin’s Delve, a Hold of Renown. I am told this is high praise among dwarves. They hide it well.',
      mine_3: 'A Wonder of the Anvilfells. Even I have heard of you now, and I do not listen to dwarves.'
    },
    durin: {
      crew: 'Saw you break that crew. Clean work. Bit of a mess at the end, but clean.',
      forest_song: 'The elves are singing about you. Loudly. For hours. Never again, wizard.',
      forest_endures: 'You kept the trees standing, I hear. Good. Someone has to.',
      mine_2: 'A Hold of Renown. My name’s on that door now, and yours beside it. I’ll not forget it.',
      mine_3:
        'A Wonder of the Anvilfells! They’ll sing of that Delve when the mountain’s dust. Proud of you, wizard.'
    },
    thessaly: {
      graduate: 'A graduate! Your credit just went up in every house in Gilden. Spend it before they notice.',
      crew: 'You broke that crew and took their purse. Tidy. I’d have hired them afterwards, but tidy.',
      forest_song:
        'The elves sang for you. Songs are worth nothing in Gilden, and I’d still give a ship for one like that.',
      forest_endures:
        'The Moriquende stands. Quarrender will be furious: they had buyers lined up for that timber.',
      forest_fallen: 'Elfhome. I’m sorry, {name}. Truly. I know what it is to watch a house fall.',
      mine_2:
        'A Hold of Renown. The Thane will send ore down the Ore Road with your name on the crates. Gilden pays for names.',
      mine_3: 'A Wonder of the Anvilfells. Do you know what that’s worth? I do. I’ve done the sums twice.',
      ashgrove:
        'I heard about Ashgrove. A tutor who sold his students to the Wound. Some debts no one can collect.'
    },
    partner: {
      graduate:
        'We did it! Well, you did it. I mostly turned up. But we did it. Drinks are on you, you’re the clever one.',
      crew: 'That crew! Did you see their faces? I’ll be telling that one for years.',
      forest_song: 'The elves sang about you. About YOU. I’m never letting you forget it.',
      forest_fallen: 'Elfhome… I’m sorry, {name}. You did everything you could. I watched.',
      mine_2: 'A Hold of Renown! Durin cried. He says it was coal dust. It was not coal dust.',
      mine_3: 'They’re carving your name into a mountain. An actual mountain.',
      ashgrove:
        'Thank you. For talking me down. I’d have done it, you know. Opened that door for Clem. I still dream about it.'
    }
  };

  // hirelings: a few lines of their own
  const HIRELINGS = {
    hold_badger: [
      '*The badger snuffles your boots, then sneezes.*',
      '*A low, contented rumble. It smells worms.*'
    ],
    any: [
      'Just glad to be out of that room, wizard. Lead on.',
      'I can still swing a blade. Don’t count me out yet.',
      'My old crew left me for dead. You didn’t. That counts for something.'
    ]
  };

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fill = (s, c) => s.replace(/\{name\}/g, c.name || 'wizard').replace(/\{me\}/g, c.me || '');
  // a line for this ally. ctx: {map, name, deeds (newest last), isCompanion}. Marks the deed it spoke of.
  // a companion found waiting at a home (step 3): glad to see you, or happy where they are
  const WAITING = {
    sylvara: [
      'You came back. The trees said you would. I did not ask them, but they said it anyway.',
      'I have been resting my roots, as it were. Where are we going?',
      'Sit a while, {name}, or walk with me. Either is a kindness.'
    ],
    durin: [
      'There you are! I was about to start counting the stones in this place. Again.',
      'Rested, fed, and bored stiff. Say the word and I’ll fetch my pick.',
      'You look like someone who needs a dwarf. Lucky for you, I’m sitting right here.'
    ],
    partner: [
      '{name}! I was starting to think you’d found a better partner. You haven’t, have you?',
      'Mrs Pegg has me washing tankards for my keep. Please take me somewhere. Anywhere.',
      'I’ve been practising. Want to see? No, better not, not indoors.'
    ],
    thessaly: [
      'You took your time. I’ve read every ledger in this street twice and started on the gutters.',
      'Brask is excellent company, provided you like grunting. Get me out of here.',
      'There you are. I have three rumours, two debts to collect and nothing to do. Shall we?'
    ],
    fl_speaker: [
      'You came back! The ancestors owe me a copper. I bet them.',
      'The camp is loud and the food is awful. Take me somewhere with fields.'
    ],
    fl_warden: [
      'The witness waits where the witness is told. Badly.',
      'Your brass-collars stare at me. I stare back. It passes the time.'
    ],
    mal: ['Captain. I’ve been reading the casualty lists. Shall we go and shorten them?'],
    frederick: ['Ah. You remembered I exist. Most people prefer not to.'],
    fl_staffmaker: [
      'I’ve been carving. Not staffs. A spoon. It’s been forty years since I made something kind.'
    ],
    fl_hedgewitch: ['Half this camp’s been to me with boils. The other half’s too proud. Let’s go.'],
    fl_corra: ['Under canvas. Like sleeping in a sack. Get me out of it.'],
    fl_sergeant: ['Captain! The new lot can’t march in a straight line. Please take me away from them.']
  };
  function talk(al, ctx) {
    if (
      ctx.waiting &&
      WAITING[al.key] &&
      !(ctx.deeds || []).some(d => !(al.heard || []).includes(d) && (DEEDS[al.key] || {})[d])
    ) {
      let s = pick(WAITING[al.key]);
      while (WAITING[al.key].length > 1 && s === al.lastLine) s = pick(WAITING[al.key]);
      al.lastLine = s;
      return fill(s, { name: ctx.name, me: al.name });
    }
    const c = { name: ctx.name, me: al.name };
    const L = LINES[al.key];
    if (!L || !ctx.isCompanion) {
      const H = HIRELINGS[al.key] || HIRELINGS.any;
      return fill(pick(H), c);
    }
    if (al.wounded) return fill(pick(L.wounded), c);
    // the newest deed they haven't spoken of
    al.heard = al.heard || [];
    const D = DEEDS[al.key] || {};
    const fresh = (ctx.deeds || []).filter(d => !al.heard.includes(d));
    if (fresh.length) {
      fresh.forEach(d => al.heard.push(d));
      for (let i = fresh.length - 1; i >= 0; i--) if (D[fresh[i]]) return fill(D[fresh[i]], c);
    }
    let k = placeKind(ctx.map);
    while (k !== 'any' && !L[k]) k = FALLBACK[k] || 'any';
    // a place line, now and then a general one, and never the same as last time
    const pool = (L[k] || []).concat(Math.random() < 0.3 || k === 'any' ? L.any : []);
    let s = pick(pool);
    if (pool.length > 1) while (s === al.lastLine) s = pick(pool);
    al.lastLine = s;
    return fill(s, c);
  }

  // ready for a lesson (docs/companion-growth-design.md, step 2): what they say first when you talk to them
  const READY = {
    sylvara: [
      'I’ve been watching how the wood answers me, and it’s asking more. There’s something new I could learn, given time away.',
      'My hands know the shape of a spell they haven’t cast yet. I’m ready to learn it, {name}.'
    ],
    durin: [
      'I’ve swung this staff enough to know what it’s missing. Time I learnt something new, {name}.',
      'Stone takes its time, and so do I, but I’m ready now. There’s a craft I could take up.'
    ],
    thessaly: [
      'I’ve been watching how you spend your mana. I could spend mine better. Find me a teacher, {name}.',
      'There’s a spell I want. I always know what I want. Now I need the time to learn it.'
    ],
    partner: [
      'I’ve been practising when you’re not looking. I think I’m ready for something new, {name}.',
      'Clemency would laugh, but I’m ready to learn more. Really ready.'
    ],
    any: ['I’m ready to learn something new.']
  };
  function ready(al, ctx) {
    return fill(pick(READY[al.key] || READY.any), { name: ctx.name, me: al.name });
  }
  window.ExploreParty = { talk, ready, placeKind, LINES, DEEDS };
})();
