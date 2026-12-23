// What your companions think of you, and what they say to each other (docs/companions-design.md, steps 6 and 7).
// Data, not code: js/explore.js asks this file who minds what you did (taste), what they say about it (react),
// what gifts they like, and which exchange of banter comes next (next). Writing more is adding entries.
//
// Regard (step 6): each companion's regard for you runs −5..5 and shows as a word (word). A big choice is a
// tag (TASTES): the Front Lines' zeal and mercy choices and endings ('fl_<ending>'), the forest year's ending
// ('forest_<ending>'), the Delve's name ('mine_<rank>') and its Heart ('heart_<bound|sealed|slain>'), a Gilden
// house you rode a charter for ('gilden_<house>'), a crew broken, graduating, Ashgrove. Only companions in your
// party notice. At −5 one leaves for home (LEAVE) and won't come back till it's −3 or better (SULK); gifts help.
//
// Banter (step 7): each pair has a thread of exchanges (BANTER) that plays in order across the game, one every
// few minutes of walking with both in your party. An exchange can wait for a place kind (js/explore_party.js's
// placeKind), something that just happened (`after`: a won fight, a zeal or mercy choice) or the night.
// Speakers are companion keys ('partner' is Wil / Nell) or 'you'; {name} is your wizard, {partner} Wil / Nell.
(function () {
  // ── regard ──
  const MIN = -5,
    MAX = 5,
    LEAVE_AT = -5, // they walk out
    BACK_AT = -3, // and will come back once you've made it up to here
    GIFT_CAP = 2; // gifts only raise regard this far (Warm): the rest is earned
  // the word for a regard: −5 Leaving, −4..−3 Bitter, −2..−1 Wary, 0..1 Steady, 2..3 Warm, 4..5 Devoted
  function word(n) {
    if (n <= -5) return 'Leaving';
    if (n <= -3) return 'Bitter';
    if (n <= -1) return 'Wary';
    if (n <= 1) return 'Steady';
    if (n <= 3) return 'Warm';
    return 'Devoted';
  }

  // who minds what: tag → change in regard. Companions who clash pull against each other (Malachar and Frederick
  // like zeal, everyone from the March's far side likes mercy), so you can't please everyone.
  const TASTES = {
    sylvara: {
      mercy: 1,
      zeal: -1,
      crew: 0,
      forest_song: 2,
      forest_endures: 1,
      forest_fallen: -1,
      heart_sealed: 1,
      heart_bound: -1,
      heart_slain: -2,
      gilden_quarrender: -1, // they sell the Wildwood's timber
      thessaly_return: -1, // Thessaly's quest's endings (js/explore_thessaly.js)
      thessaly_ledger: 1,
      fl_turncoat: 1,
      fl_truce: 1,
      fl_spared: 1,
      fl_chains: -2,
      fl_newchains: -2,
      fl_opengaol: 1,
      fl_wardbreaker: 2
    },
    durin: {
      mercy: 1,
      zeal: -1,
      crew: 1,
      mine_2: 1,
      mine_3: 2,
      heart_bound: 2,
      heart_sealed: 1,
      heart_slain: -2, // you don't kill a mountain
      gilden_ashcombe: 1, // they pay fair for ore
      gilden_varenne: -1,
      thessaly_return: -1, // a debt hidden is a debt unpaid
      thessaly_ledger: 1,
      fl_chains: -1,
      fl_newchains: -1,
      fl_deepstair: 2
    },
    partner: {
      mercy: 1,
      zeal: -1,
      crew: 1,
      graduate: 1,
      forest_song: 1,
      heart_slain: -1,
      gilden_varenne: 1, // the sea-witch was kind to gleaners
      thessaly_return: -2,
      thessaly_ledger: 2,
      fl_chains: -2,
      fl_newchains: -1,
      fl_opengaol: 1,
      fl_wardbreaker: 1
    },
    // Thessaly is naughty: a bit less than Frederick, but getting there. Mercy is a coin spent for nothing,
    // a fortune buried is a sin, and she backs whoever wins. Cruelty for its own sake bores her (zeal 0); what
    // she likes is leverage. Anything that hurts Quarrender, Varenne or Ashcombe pleases her. She pulls against
    // Durin and Sylvara on the Heart (heartsilver is worth a fleet).
    thessaly: {
      mercy: -1,
      crew: 1,
      graduate: 1,
      forest_song: 1, // Quarrender's timber contracts are worthless
      forest_endures: 1,
      mine_2: 1,
      mine_3: 2,
      heart_slain: 2,
      heart_bound: 1,
      heart_sealed: -1, // you buried a fortune
      fl_newchains: 1, // she bets on winners
      fl_chains: 1,
      fl_spared: -1,
      fl_wardbreaker: -1, // all that risk, and nobody paid you
      fl_concord: 1
    },
    mal: {
      zeal: 1,
      mercy: -1,
      crew: 1,
      heart_slain: 1,
      fl_chains: 2,
      fl_newchains: 2,
      fl_opengaol: -2,
      fl_wardbreaker: -3,
      fl_deepstair: -1,
      fl_concord: 1
    },
    frederick: {
      zeal: 1,
      mercy: -1,
      heart_slain: 2, // heartsilver
      heart_bound: 1,
      heart_sealed: -1,
      fl_newchains: 2,
      fl_opengaol: -1,
      fl_wardbreaker: -2,
      fl_deepstair: -1,
      fl_concord: 1
    },
    fl_speaker: { mercy: 1, zeal: -2, fl_deepstair: 1, fl_concord: -1 },
    fl_warden: { mercy: 1, zeal: -1, fl_deepstair: 1 },
    fl_staffmaker: { mercy: 1, zeal: -1, fl_newchains: -2, fl_deepstair: 1, fl_concord: -1 },
    fl_hedgewitch: { mercy: 1, zeal: -2, fl_deepstair: 1, fl_concord: -1 },
    fl_corra: { mercy: 1, zeal: -1, fl_concord: -2 },
    red_tusk: { crew: 1, zeal: -1, mercy: 1, fl_turncoat: 2, fl_chains: -2, fl_newchains: -2 },
    fl_sergeant: { zeal: -1, crew: 1, fl_concord: 1 }
  };
  const taste = (key, tag) => (TASTES[key] || {})[tag] || 0;

  // what they say when they notice (a few words after "Malachar approves."): by tag, else by approve / disapprove
  const REACT = {
    sylvara: {
      zeal: ['You did not have to do that.', 'The wood remembers who burns it.'],
      mercy: ['Good. Something will grow there now.', 'That was kind. Kindness is rarer than it should be.'],
      heart_slain: ['You killed a mountain’s heart. I did not think even your kind would.'],
      up: ['Well done, {name}.'],
      down: ['I hoped for better.']
    },
    durin: {
      zeal: ['That’s not soldiering, that’s spite.'],
      mercy: ['Good. A grudge you don’t start is one you needn’t settle.'],
      heart_bound: ['Bound! The mountain’ll sing of that.'],
      heart_slain: ['You broke the Heart. The mountain won’t forget it, and neither will I.'],
      up: ['Proper job.'],
      down: ['Hmph.']
    },
    partner: {
      zeal: ['That wasn’t you. Tell me that wasn’t you.', '{name}… no.'],
      mercy: ['Yes! That’s more like it.', 'Thank you. Really.'],
      up: ['Knew you had it in you.'],
      down: ['I don’t like this, {name}.']
    },
    thessaly: {
      mercy: ['Sweet. Useless, but sweet.', 'You let them go? They owed you. Now they owe you nothing.'],
      heart_sealed: ['You sealed a fortune in a hole. I shall try not to think about it. I shall fail.'],
      heart_slain: ['Heartsilver. Do you know what Gilden will pay for heartsilver? Ashcombe will weep.'],
      forest_song: ['Quarrender’s timber, gone. You’ve made a woman very happy.'],
      up: ['Shrewd, {name}.', 'A good investment.', 'Now you’re thinking like a Vellacourt.'],
      down: ['Poor business.', 'Sentiment. How expensive.']
    },
    mal: {
      zeal: ['Good. You’re learning.', 'Clean. The Prefect will hear of it, and so will I.'],
      mercy: ['Soft. It will cost you.', 'Every one you spare comes back with a spear.'],
      up: ['Results, Captain.'],
      down: ['A mistake. Note it.']
    },
    frederick: {
      zeal: ['There. Was that so hard?', 'Power, Captain. That was what it looked like.'],
      mercy: ['How touching. How useless.', 'You let it go? You had it in your hand.'],
      heart_slain: ['Heartsilver. Now that is a reward.'],
      up: ['Better.'],
      down: ['Wasted.']
    },
    fl_speaker: {
      zeal: ['The ancestors saw that. So did I.', 'There was a family in that holding, Captain.'],
      mercy: ['The furrows will remember that kindly.', 'Urzog would bow to you for that.'],
      up: ['Good.'],
      down: ['No.']
    },
    fl_warden: {
      zeal: ['I will tell Hollin of that.'],
      mercy: ['I will tell Hollin of that, too.'],
      up: ['Well done.'],
      down: ['Hm.']
    },
    fl_staffmaker: {
      zeal: ['I made staffs for men who did that.'],
      mercy: ['There. That’s one thing undone.'],
      up: ['Good.'],
      down: ['I’ve seen enough of that.']
    },
    fl_hedgewitch: {
      zeal: ['You’ll be wanting a poultice for your conscience.'],
      mercy: ['That’s the way, love.'],
      up: ['Good.'],
      down: ['Oh, Captain.']
    },
    red_tusk: {
      zeal: ['That was not fair. Fair, then finish. You forgot the first part.'],
      mercy: ['Ha! Good. A beaten foe buys you a drink.'],
      up: ['Good fight!'],
      down: ['Hrm.']
    },
    fl_corra: {
      zeal: ['Surface cruelty. It is the same as ours, only louder.'],
      mercy: ['The deep folk keep a ledger too. That goes in it.'],
      up: ['Good.'],
      down: ['No.']
    },
    fl_sergeant: {
      zeal: ['The lads won’t like that, Captain.'],
      up: ['Nice one, Captain.'],
      down: ['Captain…']
    }
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function react(key, tag, d) {
    const R = REACT[key] || {};
    const pool = R[tag] || (d > 0 ? R.up : R.down);
    return pool ? pick(pool) : '';
  }

  // ── gifts: each likes a kind of thing. Items: 'potion', 'spill:<element>', 'ale' (bought there and then, only
  // at a tavern). One gift each between nights' sleep, and gifts only raise regard as far as GIFT_CAP.
  const GIFTS = {
    sylvara: {
      likes: ['spill:water', 'spill:air', 'potion'],
      thanks: [
        'For me? It hums like a spring after rain. Thank you, {name}.',
        'You remembered I like small, living things. This is almost one.'
      ]
    },
    durin: {
      likes: ['ale', 'spill:earth', 'spill:fire'],
      thanks: ['Now that is a proper gift. You can stay.', 'Hah! You know a dwarf, wizard. Cheers.']
    },
    partner: {
      likes: ['ale', 'spill:water', 'potion'],
      thanks: [
        'You shouldn’t have. No, you should. Thank you!',
        'I’m keeping this. Forever. Or till Tuesday.'
      ]
    },
    thessaly: {
      likes: ['spill:arcane', 'spill:water', 'ale'],
      thanks: [
        'For me? I shall have it valued. Not to sell it. I like to know what people think I’m worth.',
        'Quintessence. You do know how to talk to a Vellacourt. Don’t tell Brask. He’ll want a raise.'
      ]
    },
    mal: {
      likes: ['spill:dark', 'spill:fire'],
      thanks: ['A trophy. Good. You understand me better than the Prefect does.']
    },
    frederick: {
      likes: ['spill:dark', 'spill:fire', 'spill:arcane'],
      thanks: ['Quintessence. You know the way to a man’s heart, Captain. Through his ambition.']
    },
    fl_speaker: { likes: ['spill:earth', 'ale'], thanks: ['The ancestors like this. I like it more.'] },
    fl_warden: { likes: ['potion', 'ale'], thanks: ['Practical. Hollin thanks you.'] },
    fl_staffmaker: {
      likes: ['spill:arcane', 'spill:lightning'],
      thanks: ['I’ll wire this into something kind.']
    },
    fl_hedgewitch: {
      likes: ['potion', 'spill:water'],
      thanks: ['Oh, that’ll go in a draught. Thank you, love.']
    },
    fl_corra: { likes: ['spill:earth', 'spill:dark'], thanks: ['From under the ground. You listened.'] },
    red_tusk: {
      likes: ['ale', 'spill:fire'],
      thanks: ['Ha! A gift. Now I owe you a fight. A friendly one.']
    },
    fl_sergeant: { likes: ['ale', 'potion'], thanks: ['You’re a gent, Captain. Of sorts.'] }
  };

  // walking out, and being found again
  const LEAVE = {
    sylvara:
      'I cannot walk this road with you, {name}. I am going home. Come to Elfhome when you remember who you were.',
    durin:
      'That’s it. I’m off. You know where the Anvilfells are, if you ever want to say sorry like a dwarf.',
    partner: 'I’m going back to Wrenford. Don’t follow me. Not yet.',
    thessaly:
      'Our arrangement is at an end, {name}. Brask, Oddny: we’re leaving. I’ll be at my gate in Gilden, where people at least lie to me politely.',
    mal: 'I serve results, Captain, and you have stopped producing them. Find me at camp when you remember how.',
    frederick: 'You bore me. I shall wait at camp for someone who doesn’t.',
    fl_speaker: 'I cannot sing beside you any more. I will be at the camp, listening for a better song.',
    fl_warden: 'The truce’s witness has seen enough. I will wait at the camp.',
    fl_staffmaker: 'I didn’t leave one prison to carry the keys for another. I’ll be at the camp.',
    fl_hedgewitch: 'I’ll not be party to it, love. I’ll wait at the camp.',
    fl_corra: 'The deep folk have a word for what you are. I will not say it. I will wait at the camp.',
    red_tusk:
      'There is no honour walking with you, little mage. I am going back to the Wallow. Come and earn it again.',
    fl_sergeant: 'Permission to fall out, Captain. Permanently. I’ll be at camp.'
  };
  const SULK = {
    sylvara: ['I am still angry, {name}. Trees are slow to forgive. So am I.'],
    durin: ['Still sore, wizard. A grudge wants settling, not ignoring.'],
    partner: ['Not yet. I’m still thinking about it.'],
    thessaly: ['I keep a list, {name}. You are on it. Not the good one.'],
    any: ['Not yet, Captain.', 'I’m not ready to walk with you again.']
  };
  const BACK = {
    sylvara: 'Very well. The wood forgives, in time. So do I.',
    durin: 'Grudge settled. Don’t make me open another.',
    partner: 'Fine. Fine! But you’re buying the pies.',
    thessaly: 'Very well. The debt is written off. I never write off a debt twice.',
    any: 'All right. Let’s go.'
  };

  // ── banter: pair threads, in order ──
  // { a, b, when: {place, after, night}, lines: [[who, text], …] }; a pair's thread is its entries in this order
  const BANTER = [
    // Durin and Sylvara: stone and root, a grudging respect
    {
      a: 'durin',
      b: 'sylvara',
      lines: [
        ['durin', 'Your trees crack stone, you know. A root in a wall, and in a hundred years, no wall.'],
        ['sylvara', 'And your stone outlives every tree I have planted. We each have our patience, Durin.'],
        ['durin', 'Hmph. Mine’s quicker.']
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { place: ['ruins', 'wound', 'drowned', 'wrenford', 'hollowmere', 'gilden', 'anvilmoot'] },
      lines: [
        ['sylvara', 'You keep touching the walls.'],
        [
          'durin',
          'Reading them. This one was laid by someone who cared. That one, by someone paid by the day.'
        ],
        ['sylvara', 'You can tell that from the stone?'],
        ['durin', 'Same as you can tell a tree that was loved from one that was only watered.'],
        ['sylvara', '…Yes. I suppose you can.']
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      lines: [
        ['durin', 'Elf. What do you drink, when you drink?'],
        ['sylvara', 'Dew, at dawn. Spring water. Once, in the year of the long frost, mead.'],
        ['durin', 'Once! In six hundred years!'],
        ['sylvara', 'It was very good mead.']
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { after: 'fight' },
      lines: [
        ['sylvara', 'You stood in front of me, back there.'],
        ['durin', 'You were in the way of my hammer. I was moving you.'],
        ['sylvara', 'You were in front of me, Durin.'],
        ['durin', '…Don’t tell anyone.']
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { night: true },
      lines: [
        ['sylvara', 'When you go back under the mountain, will you miss the sky?'],
        ['durin', 'No. Aye. Bits of it. The stars. Don’t tell the Thane.'],
        ['sylvara', 'When I go back under the trees, I will miss the stone. A little. Do not tell Olwen.'],
        ['durin', 'Deal.']
      ]
    },
    // Wil / Nell and Sylvara
    {
      a: 'partner',
      b: 'sylvara',
      lines: [
        ['partner', 'Is it true elves don’t sleep?'],
        ['sylvara', 'We sleep. We simply do not snore, {partner}.'],
        ['partner', 'I don’t snore!'],
        ['sylvara', 'The owls of Elfhome would disagree.']
      ]
    },
    {
      a: 'partner',
      b: 'sylvara',
      when: { place: ['drowned', 'wound', 'ruins'] },
      lines: [
        ['sylvara', 'You keep looking at the water.'],
        ['partner', 'My sister. Clemency. She’s… somewhere in all this.'],
        ['sylvara', 'Then we will look with you, and not look away.'],
        ['partner', 'Thanks. Really.']
      ]
    },
    {
      a: 'partner',
      b: 'sylvara',
      lines: [
        ['partner', 'How do you stay so calm all the time?'],
        ['sylvara', 'I am not calm. I am old. They look alike from outside.'],
        ['partner', 'Brilliant. So I just have to wait six hundred years.'],
        ['sylvara', 'Five hundred and eighty-one. You have a head start.']
      ]
    },
    // Wil / Nell and Durin
    {
      a: 'durin',
      b: 'partner',
      lines: [
        ['partner', 'Can you teach me a rune? Just a little one.'],
        ['durin', 'Runes aren’t taught. They’re earned.'],
        ['partner', 'Fine. How do I earn one?'],
        ['durin', 'Carry my pack to the next inn.'],
        ['partner', '…That’s not how runes work.'],
        ['durin', 'Try it and see.']
      ]
    },
    {
      a: 'durin',
      b: 'partner',
      when: { place: ['tavern', 'road'] },
      lines: [
        ['durin', 'Your round, {partner}.'],
        ['partner', 'I was a student! I’m a professional pauper.'],
        ['durin', 'Then I’ll pay. Once. Write it in your little notebook.'],
        ['partner', 'I’m writing it in very large letters.']
      ]
    },
    {
      a: 'durin',
      b: 'partner',
      when: { after: 'fight' },
      lines: [
        ['partner', 'Did you see that? I hit it first!'],
        ['durin', 'You hit it second. I hit it first, then you hit it, then it fell over from the shame.'],
        ['partner', 'I’m counting it.']
      ]
    },
    // Thessaly and Durin: paper money and honest scales
    {
      a: 'durin',
      b: 'thessaly',
      lines: [
        [
          'thessaly',
          'Stonedeep sells its ore to Ashcombe at four shillings the hundredweight. You could get six.'
        ],
        ['durin', 'Ashcombe’s scales are honest. Four on an honest scale beats six on a crooked one.'],
        ['thessaly', 'There are no honest scales in Gilden, Durin.'],
        ['durin', 'Then I’ll bring my own.']
      ]
    },
    {
      a: 'durin',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['durin', 'Paper money. They hand you paper and call it silver.'],
        ['thessaly', 'They hand you a promise and call it paper. The silver is in a vault on the Hill.'],
        ['durin', 'And whose vault?'],
        ['thessaly', 'That, my dear dwarf, is the only question in Gilden worth asking.']
      ]
    },
    {
      a: 'durin',
      b: 'thessaly',
      when: { after: 'fight' },
      lines: [
        ['thessaly', 'You stood between me and that blade.'],
        ['durin', 'Aye. You owe me.'],
        ['thessaly', 'I always pay my debts.'],
        ['durin', 'I know. That’s why I did it.']
      ]
    },
    // Thessaly and Sylvara: the price of everything and the value of nothing, or the other way round
    {
      a: 'sylvara',
      b: 'thessaly',
      lines: [
        ['thessaly', 'What is a Heart Tree worth, Sylvara? Roughly.'],
        ['sylvara', 'Everything. Nothing. It is not for sale.'],
        ['thessaly', 'Everything is for sale. Some things are just very expensive.'],
        [
          'sylvara',
          'Then you will never be able to afford it, and neither will anyone else. That is how we keep it.'
        ]
      ]
    },
    {
      a: 'sylvara',
      b: 'thessaly',
      when: { night: true },
      lines: [
        ['sylvara', 'You do not sleep well.'],
        ['thessaly', 'I sleep perfectly. I simply do it with one eye open.'],
        ['sylvara', 'Since the ships?'],
        ['thessaly', '…Since the ships.'],
        ['sylvara', 'Then I will keep watch, and you may close the other one.']
      ]
    },
    {
      a: 'sylvara',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['sylvara', 'Every ship in this harbour was a forest once.'],
        [
          'thessaly',
          'And every forest is a fleet that hasn’t been cut yet. We are not going to agree, are we?'
        ],
        ['sylvara', 'No. But you said it gently. That is a start.']
      ]
    },
    // Thessaly and Wil / Nell: a gleaner's child and a fallen noble
    {
      a: 'partner',
      b: 'thessaly',
      lines: [
        ['partner', 'So you’re a noble? Like, a proper one? With a palace?'],
        ['thessaly', 'I have a palace. It has a chain on the gate and nobody in it.'],
        ['partner', 'That’s still more palace than me.'],
        [
          'thessaly',
          'For now. One day I shall have four palaces, and the other three families will rent rooms in them.'
        ],
        ['partner', 'That’s… a plan?'],
        ['thessaly', 'That, {partner}, is the plan.']
      ]
    },
    {
      a: 'partner',
      b: 'thessaly',
      when: { place: ['tavern', 'road'] },
      lines: [
        ['thessaly', 'You sold spill for Widow Coyle at four shillings.'],
        ['partner', 'How do you know that?'],
        ['thessaly', 'I know everything that crosses a ledger. She sold it on for eight.'],
        ['partner', 'She WHAT?'],
        ['thessaly', 'Welcome to commerce.']
      ]
    },
    {
      a: 'partner',
      b: 'thessaly',
      when: { place: ['drowned', 'wound', 'ruins'] },
      lines: [
        [
          'partner',
          'You lost your family’s ships. I lost my sister in here. Do you ever stop thinking about it?'
        ],
        ['thessaly', 'No.'],
        ['partner', 'Oh.'],
        [
          'thessaly',
          'Somebody always profits, {partner}. Find who profited, and make them pay. That’s what I’m doing. It’s very soothing.'
        ],
        ['partner', 'That’s… actually quite frightening.'],
        ['thessaly', 'Thank you.']
      ]
    },
    // Thessaly and her bodyguards: she treats them badly and they grumble (the user's idea). Brask and Oddny
    // count as present whenever she's in your party (js/explore.js), so these play with her alone too.
    {
      a: 'brask',
      b: 'thessaly',
      lines: [
        ['brask', 'My lady. About my wages.'],
        ['thessaly', 'Paid to the end of the month, Brask.'],
        ['brask', 'Which month?'],
        ['thessaly', 'A future one. Have faith.']
      ]
    },
    {
      a: 'oddny',
      b: 'thessaly',
      lines: [
        ['oddny', 'That bandit nearly took my arm off, my lady.'],
        ['thessaly', 'Nearly. And yet here it is, still attached and still on my payroll. You’re welcome.'],
        ['oddny', 'I don’t think that’s how thanks works.']
      ]
    },
    {
      a: 'brask',
      b: 'oddny',
      lines: [
        ['brask', 'She docked me again.'],
        ['oddny', 'What for this time?'],
        ['brask', 'Breathing loudly in her presence.'],
        ['oddny', 'You do breathe loudly.'],
        ['brask', 'I’m a Varg, Oddny. I have a lot of nose.']
      ]
    },
    {
      a: 'brask',
      b: 'thessaly',
      when: { after: 'fight' },
      lines: [
        ['thessaly', 'Brask, you were slow.'],
        ['brask', 'I was stabbed, my lady.'],
        ['thessaly', 'Slowly. I saw it.']
      ]
    },
    {
      a: 'oddny',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['thessaly', 'Oddny, smile at the Varenne guards. Nicely. Ask how much they’re paid.'],
        ['oddny', 'Double what you pay us, my lady. I already asked.'],
        ['thessaly', 'Then they’re fools to be bought so dear. You two are a bargain.'],
        ['oddny', 'She means that as a compliment, Brask.'],
        ['brask', 'I know. That’s the worst part.']
      ]
    },
    {
      a: 'brask',
      b: 'oddny',
      when: { place: ['tavern'] },
      lines: [
        ['oddny', 'She’s ordered for us.'],
        ['brask', 'Ale?'],
        ['oddny', 'Water. "To keep you sharp."'],
        ['brask', 'She’s having the wine.'],
        ['oddny', '"To keep her sharp."']
      ]
    },
    {
      a: 'brask',
      b: 'thessaly',
      when: { night: true },
      lines: [
        ['thessaly', 'Brask, you take the first watch. And the second. Oddny takes the third.'],
        ['brask', 'And you, my lady?'],
        ['thessaly', 'I take the credit. Someone has to.']
      ]
    },
    {
      a: 'oddny',
      b: 'thessaly',
      when: { after: 'fight' },
      lines: [
        ['oddny', 'I went down, my lady. Got back up again.'],
        ['thessaly', 'You always do. It’s the only reason I keep you.'],
        ['oddny', '…Was that nearly kind?'],
        ['thessaly', 'Don’t get used to it. I’m docking you for the dent in your breastplate.']
      ]
    },
    {
      a: 'brask',
      b: 'oddny',
      when: { place: ['ruins', 'wound', 'drowned'] },
      lines: [
        ['brask', 'If she gets the palace back, d’you think she’ll pay us what she owes?'],
        ['oddny', 'If she gets the palace back, she’ll own the bank that owes us.'],
        ['brask', 'So no.'],
        ['oddny', 'So she’ll charge us interest on it.']
      ]
    },
    {
      a: 'brask',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['thessaly', 'There. Ashcombe’s counting-house. One day that door will have my crest on it.'],
        ['brask', 'And us, my lady? Will we get a raise?'],
        ['thessaly', 'You’ll get a uniform, Brask. With my crest on it. Think of the prestige.'],
        ['brask', 'Can I eat the prestige?']
      ]
    },
    // the guards and the other companions: everyone has an opinion on the lady
    {
      a: 'brask',
      b: 'durin',
      lines: [
        ['durin', 'Your lady pays you, lad?'],
        ['brask', 'In promises.'],
        ['durin', 'In the Anvilfells we’d call that a grudge. Want me to carve it in stone for you?'],
        ['brask', '…Could you? A big one?']
      ]
    },
    {
      a: 'oddny',
      b: 'sylvara',
      lines: [
        ['sylvara', 'Why do you stay with her, Oddny?'],
        ['oddny', 'Somebody has to keep her alive till she pays us.'],
        ['sylvara', 'And when she does?'],
        ['oddny', 'Then I’ll have to think of a new reason. I expect it’ll take a while.']
      ]
    },
    {
      a: 'oddny',
      b: 'partner',
      lines: [
        ['partner', 'Is she always like this?'],
        ['oddny', 'Like what?'],
        ['partner', 'Like she’s about to sell us all and keep the change.'],
        ['oddny', 'No. Sometimes she’s asleep.']
      ]
    },
    // Malachar and Corra: he'd have hanged her
    {
      a: 'fl_corra',
      b: 'mal',
      lines: [
        ['mal', 'The Prefect wanted you swinging from the Stair, dwarf.'],
        ['fl_corra', 'I know. I heard him say it. Deep folk hear everything.'],
        ['mal', 'I would have tied the knot myself.'],
        ['fl_corra', 'Then I am glad your hands were busy with something else.']
      ]
    },
    {
      a: 'fl_corra',
      b: 'mal',
      when: { place: ['march'] },
      lines: [
        ['fl_corra', 'Your Dominion builds in brass because it cannot work stone.'],
        ['mal', 'Our Dominion builds in brass because brass is cheaper than loyalty.'],
        ['fl_corra', 'And which is it short of?'],
        ['mal', 'Neither, while I’m watching.']
      ]
    },
    {
      a: 'fl_corra',
      b: 'mal',
      when: { after: 'fight' },
      lines: [
        ['mal', 'You fight well, for a mole.'],
        ['fl_corra', 'You fight well, for a man who talks.'],
        ['mal', '…Was that a compliment?'],
        ['fl_corra', 'No.']
      ]
    },
    {
      a: 'fl_corra',
      b: 'mal',
      lines: [
        ['mal', 'I don’t trust you.'],
        ['fl_corra', 'Good. Trust is how my people lost the Low Pass.'],
        ['mal', 'Then we understand each other.'],
        ['fl_corra', 'We do not. But we can walk the same road.']
      ]
    },
    // Wil / Nell and Frederick: power at any price, and someone who saw what the Wound does
    {
      a: 'frederick',
      b: 'partner',
      lines: [
        ['frederick', 'Water magic. Pleasant. Useful for putting out other people’s fires.'],
        ['partner', 'I saw what the Wound did to people who wanted more power. It ate them.'],
        ['frederick', 'It ate the weak ones.'],
        ['partner', 'It ate my sister.'],
        ['frederick', '…Then she wanted something. That’s more than most.']
      ]
    },
    {
      a: 'frederick',
      b: 'partner',
      lines: [
        ['partner', 'Why do you serve them? You don’t even believe the Creed.'],
        ['frederick', 'Belief is for people who can’t afford a better reason.'],
        ['partner', 'And yours is?'],
        ['frederick', 'Everything they’ll let me take on my way up.']
      ]
    },
    {
      a: 'frederick',
      b: 'partner',
      when: { after: 'fight' },
      lines: [
        ['frederick', 'You held back. I saw it.'],
        ['partner', 'I didn’t want to kill them.'],
        ['frederick', 'One day that will cost you something you can’t pay back.'],
        ['partner', 'Then I’ll owe it. Better than being you.']
      ]
    },
    // the Spirit-Speaker and the staff-maker: two kinds of magic nobody taught in a university
    {
      a: 'fl_speaker',
      b: 'fl_staffmaker',
      lines: [
        ['fl_staffmaker', 'Who taught you?'],
        ['fl_speaker', 'Urzog, by the fire, in words. Nobody writes the spirits down.'],
        [
          'fl_staffmaker',
          'I spent forty years writing magic down so it could be broken. Perhaps you have the better way.'
        ],
        ['fl_speaker', 'Perhaps you could unlearn. We have songs for that too.']
      ]
    },
    {
      a: 'fl_speaker',
      b: 'fl_staffmaker',
      lines: [
        ['fl_speaker', 'Your hands shake when you see a silence staff.'],
        ['fl_staffmaker', 'Not with fear. With wanting to take it apart.'],
        ['fl_speaker', 'Then let us find some to take apart.'],
        ['fl_staffmaker', 'Now that, Speaker, is the first sensible thing anyone’s said to me in years.']
      ]
    },
    {
      a: 'fl_speaker',
      b: 'fl_staffmaker',
      lines: [
        ['fl_staffmaker', 'Your ancestors. Do they answer?'],
        ['fl_speaker', 'When they like you. They do not like you yet.'],
        ['fl_staffmaker', 'Fair. I’m not sure I like me yet either.']
      ]
    },
    // the staff-maker and the hedge-witch
    {
      a: 'fl_hedgewitch',
      b: 'fl_staffmaker',
      lines: [
        ['fl_hedgewitch', 'You made the staffs that hunted us.'],
        ['fl_staffmaker', 'I did.'],
        ['fl_hedgewitch', 'And now you break them.'],
        ['fl_staffmaker', 'Every one I can find.'],
        ['fl_hedgewitch', 'Then you’ve a long road. I’ll keep you in poultices.']
      ]
    },
    {
      a: 'fl_hedgewitch',
      b: 'fl_staffmaker',
      lines: [
        ['fl_staffmaker', 'Nettle. Is she safe?'],
        ['fl_hedgewitch', 'Safer than anywhere in Stillmark. Not as safe as I’d like.'],
        ['fl_staffmaker', 'Nothing ever is.']
      ]
    },
    {
      a: 'fl_hedgewitch',
      b: 'fl_staffmaker',
      when: { after: 'fight' },
      lines: [
        ['fl_hedgewitch', 'Drink this.'],
        ['fl_staffmaker', 'What is it?'],
        ['fl_hedgewitch', 'Ale, love. I’m not always a witch.']
      ]
    },
    // Malachar and Frederick: two Dominion men, neither believing the other
    {
      a: 'frederick',
      b: 'mal',
      lines: [
        ['mal', 'Sallow sent you to watch me.'],
        ['frederick', 'Sallow sent me to watch the Captain. You I watch for fun.'],
        ['mal', 'Charming.']
      ]
    },
    {
      a: 'frederick',
      b: 'mal',
      lines: [
        ['frederick', 'You believe it, don’t you? One Brass, One Will.'],
        ['mal', 'I believe in results. The Creed happens to produce them.'],
        ['frederick', 'So did the Wound.'],
        ['mal', '…Careful, Frederick.']
      ]
    },
    {
      a: 'frederick',
      b: 'mal',
      when: { after: 'fight' },
      lines: [
        ['frederick', 'Your heart isn’t in it any more.'],
        ['mal', 'My heart was never in it. My orders were.'],
        ['frederick', 'And when the orders change?'],
        ['mal', 'Then I’ll see which way you jump first.']
      ]
    },
    // the staff-maker and Corra
    {
      a: 'fl_corra',
      b: 'fl_staffmaker',
      lines: [
        ['fl_corra', 'Our staffs are carved from bone and they still sing. Yours are silent.'],
        ['fl_staffmaker', 'That was the point of them. I’m sorry.'],
        ['fl_corra', 'Do not apologise to me. Apologise to the wizards.']
      ]
    },
    {
      a: 'fl_corra',
      b: 'fl_staffmaker',
      when: { after: 'fight' },
      lines: [
        ['fl_staffmaker', 'Your traps.'],
        ['fl_corra', 'Yes?'],
        ['fl_staffmaker', 'Beautiful work.'],
        ['fl_corra', '…Thank you. No one up here has said that.']
      ]
    },
    // Malachar and the staff-maker
    {
      a: 'fl_staffmaker',
      b: 'mal',
      lines: [
        ['mal', 'You made our silence staffs. Fine work.'],
        ['fl_staffmaker', 'I made every one with a flaw at the grip.'],
        ['mal', '…I’ll be checking mine.'],
        ['fl_staffmaker', 'You don’t carry one.'],
        ['mal', 'Then I’ll be checking everyone’s.']
      ]
    },
    // Frederick and Corra
    {
      a: 'fl_corra',
      b: 'frederick',
      lines: [
        ['frederick', 'The mountain hums. There’s power down there.'],
        ['fl_corra', 'There is. And it is not yours.'],
        ['frederick', 'Everything is someone’s until someone else takes it.'],
        ['fl_corra', 'Then come down and try. The mountain likes visitors. It keeps them.']
      ]
    },
    // ── the Red Tusk (the Xangar pit's champion, js/explore_pit.js) and everyone else ──
    // Sylvara: he wants a fight, she wants him to be quiet in her wood
    {
      a: 'red_tusk',
      b: 'sylvara',
      lines: [
        ['red_tusk', 'Elf! How old are you?'],
        ['sylvara', 'Older than your grandmother’s grandmother, Haxx.'],
        ['red_tusk', 'Ha! Then you have seen many good fights.'],
        ['sylvara', 'I have seen many fights. Very few of them were good.'],
        ['red_tusk', 'You were watching the wrong ones.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'sylvara',
      when: { after: 'fight' },
      lines: [
        ['red_tusk', 'Your vines held that one still for me. A fine trick. Not fair, but fine.'],
        ['sylvara', 'It was not a trick. It was mercy. You would have taken his head.'],
        ['red_tusk', 'I would have taken his axe and bought him a drink.'],
        ['sylvara', '…Then perhaps I misjudged you.'],
        ['red_tusk', 'Everybody does! It is my best weapon.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'sylvara',
      when: { night: true },
      lines: [
        ['sylvara', 'You are humming.'],
        ['red_tusk', 'A Xangar song. For the ones who did not get up from the sand.'],
        ['sylvara', 'I did not think the Wallow mourned.'],
        [
          'red_tusk',
          'We mourn loudest of all. That is why we fight in front of a crowd. Someone must remember.'
        ]
      ]
    },
    // Durin: two brawlers who'd rather arm-wrestle than talk
    {
      a: 'red_tusk',
      b: 'durin',
      lines: [
        ['red_tusk', 'Dwarf. That pauldron I wear came off one of yours.'],
        ['durin', 'I’d noticed. Clan Coldforge work. Poor riveting.'],
        ['red_tusk', 'He said the same, while I was taking it.'],
        ['durin', 'Did he live?'],
        ['red_tusk', 'Of course he lived! He bought the first round.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'durin',
      when: { place: ['tavern', 'road'] },
      lines: [
        ['red_tusk', 'Arm-wrestle. Now. The loser pays.'],
        ['durin', 'Your arm’s the length of my leg.'],
        ['red_tusk', 'Then use your leg.'],
        ['durin', '…Fine. And when I win, you never mention my height again.'],
        ['red_tusk', 'Agreed, little one.'],
        ['durin', 'That’s it. Table. Now.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'durin',
      when: { after: 'fight' },
      lines: [
        ['durin', 'You charged straight past me.'],
        ['red_tusk', 'You were slow.'],
        ['durin', 'I was holding the line. That’s what a line is for.'],
        ['red_tusk', 'A line is something you stand behind while I win. You did it very well.'],
        ['durin', 'Was that… a compliment?'],
        ['red_tusk', 'Do not let it go to your beard.']
      ]
    },
    // Wil / Nell: wants to learn to brawl; he wants to learn a spell
    {
      a: 'red_tusk',
      b: 'partner',
      lines: [
        ['partner', 'Teach me to throw a punch like that.'],
        ['red_tusk', 'Ha! First, stop punching with your thumb inside your fist, {partner}.'],
        ['partner', 'Is that what I’ve been doing?'],
        ['red_tusk', 'Every time. I have been too polite to say.'],
        ['partner', 'You threw a man into a brazier yesterday.'],
        ['red_tusk', 'Politely.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'partner',
      when: { after: 'fight' },
      lines: [
        ['red_tusk', 'That fist of yours, with the fire in it. Show me again.'],
        ['partner', 'Spellfist? You can’t do it without magic.'],
        ['red_tusk', 'I could try. Hold still.'],
        ['partner', 'No. No no no. Put me down.']
      ]
    },
    // Thessaly: a merchant's daughter and a man with no use for money
    {
      a: 'red_tusk',
      b: 'thessaly',
      lines: [
        ['thessaly', 'What does a pit champion earn, out of interest?'],
        ['red_tusk', 'Respect. Drinks. A plate off whoever I beat.'],
        ['thessaly', 'No coin at all?'],
        ['red_tusk', 'Yuxx’pukk keeps the coin. I keep my friends.'],
        ['thessaly', 'How… quaint. Brask, write that down. Never let the help hear it.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['red_tusk', 'Your city has no pit.'],
        ['thessaly', 'It has the Exchange.'],
        ['red_tusk', 'Is that where you fight?'],
        ['thessaly', 'Every day at noon, darling. Nobody bleeds, and everyone loses.'],
        ['red_tusk', 'That is the saddest thing I have ever heard.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'brask',
      lines: [
        ['red_tusk', 'You. Guard. Your lady pays you?'],
        ['brask', 'In theory.'],
        ['red_tusk', 'Come to the Wallow. Fight on the sand. The crowd pays in roars.'],
        ['brask', 'Can I eat roars?'],
        ['red_tusk', 'No. But you will not notice you are hungry.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'oddny',
      when: { after: 'fight' },
      lines: [
        ['red_tusk', 'You fought well, shield-woman. You took two blows meant for your lady.'],
        ['oddny', 'Three. She only counts the ones she saw.'],
        ['red_tusk', 'I saw all three. In the Wallow you would have a plate for that.'],
        ['oddny', 'In Gilden I get docked for the dent.']
      ]
    },
    // the Mainland: the Urth pushed the Xangar out to the Mire, and nobody has forgotten
    {
      a: 'red_tusk',
      b: 'fl_speaker',
      lines: [
        ['fl_speaker', 'Xangar. My grandmother said your people would rather fight than farm.'],
        ['red_tusk', 'Your grandmother said true. We fought for the good land. Your people farmed it.'],
        ['fl_speaker', 'The ancestors say there was blood on both sides.'],
        [
          'red_tusk',
          'There always is. That is why we keep our fights fair now, Urth. So it stays on the sand.'
        ]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_speaker',
      when: { night: true },
      lines: [
        ['red_tusk', 'Do the Urth still sing the old songs? The ones before the split?'],
        ['fl_speaker', 'Some. The Spirit-Speaker keeps them. He says they are not ours alone.'],
        ['red_tusk', '…Sing one.'],
        ['fl_speaker', 'Only if you sing the next.'],
        ['red_tusk', 'Hrm. Quietly, then. I have a reputation.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_warden',
      lines: [
        ['red_tusk', 'Hold-warden. Your steel is very clean.'],
        ['fl_warden', 'It is cared for. Yours is very… varied.'],
        ['red_tusk', 'Each piece is a story.'],
        ['fl_warden', 'Each piece is somebody else’s armour.'],
        ['red_tusk', 'Exactly! Stories!']
      ]
    },
    {
      a: 'red_tusk',
      b: 'mal',
      lines: [
        ['mal', 'An orc. The Dominion pays well for those, Captain.'],
        ['red_tusk', 'Say that again, battle-mage, on the sand. Fair, and to the finish.'],
        ['mal', 'I don’t fight fair.'],
        ['red_tusk', 'Then you have never really fought. Only won.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'frederick',
      lines: [
        ['frederick', 'Raw strength. No craft, no ambition. What a waste.'],
        ['red_tusk', 'You want power, black wizard? What will you do with it?'],
        ['frederick', 'Take more.'],
        ['red_tusk', 'And then?'],
        ['frederick', '…'],
        ['red_tusk', 'Ha! That is what I thought. Come and have a drink, it is cheaper.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_corra',
      lines: [
        ['red_tusk', 'Deep dwarf. Is it true you lay traps for fun?'],
        ['fl_corra', 'For safety. Fun is a surface word.'],
        ['red_tusk', 'A trap is not a fair fight.'],
        ['fl_corra', 'A mountain falling on you is not a fair fight either. I make it fairer.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_staffmaker',
      lines: [
        ['red_tusk', 'Old man. You make weapons?'],
        ['fl_staffmaker', 'I made them. Now I unmake them.'],
        ['red_tusk', 'Make me one more. A good cleaver. Then unmake it after I have used it.'],
        ['fl_staffmaker', 'That is the most honest commission I have had in forty years.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_hedgewitch',
      when: { after: 'fight' },
      lines: [
        ['fl_hedgewitch', 'Sit down, you great lump. You’re bleeding on my boots.'],
        ['red_tusk', 'Lagg’virr would have closed this with a hum.'],
        ['fl_hedgewitch', 'Well, Lagg’virr isn’t here, love, and I don’t hum. Hold still.'],
        ['red_tusk', '…You are fiercer than the Pit-Mother.'],
        ['fl_hedgewitch', 'Thank you.']
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_sergeant',
      lines: [
        ['fl_sergeant', 'Captain says you were a champion. Of a mud pit.'],
        ['red_tusk', 'Of the Red Wallow. Nine winters unbeaten.'],
        ['fl_sergeant', 'I was a carter for nine winters. Unbeaten too. Never lost a cabbage.'],
        ['red_tusk', 'Ha! We are both legends, then.']
      ]
    }
  ];
  const pairKey = (a, b) => [a, b].sort().join('|');
  const threads = {};
  BANTER.forEach(e => (threads[pairKey(e.a, e.b)] = threads[pairKey(e.a, e.b)] || []).push(e));

  // does an exchange's `when` hold now? ctx: {place, after, night}
  function fits(e, ctx) {
    const w = e.when || {};
    if (w.place && !w.place.includes(ctx.place)) return false;
    if (w.after && ctx.after !== w.after) return false;
    if (w.night && !ctx.night) return false;
    return true;
  }
  // the next exchange for the companions present: ctx {present: [keys], place, after, night}, done {pair: n}.
  // Each pair's thread runs in order; of the pairs whose next exchange fits, the one that's spoken least goes.
  function next(ctx, done) {
    const keys = ctx.present || [],
      ready = [];
    for (let i = 0; i < keys.length; i++)
      for (let j = i + 1; j < keys.length; j++) {
        const pk = pairKey(keys[i], keys[j]),
          th = threads[pk],
          n = (done && done[pk]) || 0;
        if (th && n < th.length && fits(th[n], ctx)) ready.push({ pair: pk, n, entry: th[n] });
      }
    if (!ready.length) return null;
    ready.sort((x, y) => x.n - y.n || Math.random() - 0.5);
    return ready[0];
  }
  // how many exchanges each pair has, for tests and the docs
  const sizes = () => Object.fromEntries(Object.entries(threads).map(([k, v]) => [k, v.length]));

  window.CompanionTalk = {
    MIN,
    MAX,
    LEAVE_AT,
    BACK_AT,
    GIFT_CAP,
    word,
    taste,
    react,
    TASTES,
    REACT,
    GIFTS,
    LEAVE,
    SULK,
    BACK,
    BANTER,
    pairKey,
    next,
    sizes,
    pick
  };
})();
