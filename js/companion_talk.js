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
      fl_chains: -2,
      fl_newchains: -1,
      fl_opengaol: 1,
      fl_wardbreaker: 1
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
    fl_sergeant: { likes: ['ale', 'potion'], thanks: ['You’re a gent, Captain. Of sorts.'] }
  };

  // walking out, and being found again
  const LEAVE = {
    sylvara:
      'I cannot walk this road with you, {name}. I am going home. Come to Elfhome when you remember who you were.',
    durin:
      'That’s it. I’m off. You know where the Anvilfells are, if you ever want to say sorry like a dwarf.',
    partner: 'I’m going back to Wrenford. Don’t follow me. Not yet.',
    mal: 'I serve results, Captain, and you have stopped producing them. Find me at camp when you remember how.',
    frederick: 'You bore me. I shall wait at camp for someone who doesn’t.',
    fl_speaker: 'I cannot sing beside you any more. I will be at the camp, listening for a better song.',
    fl_warden: 'The truce’s witness has seen enough. I will wait at the camp.',
    fl_staffmaker: 'I didn’t leave one prison to carry the keys for another. I’ll be at the camp.',
    fl_hedgewitch: 'I’ll not be party to it, love. I’ll wait at the camp.',
    fl_corra: 'The deep folk have a word for what you are. I will not say it. I will wait at the camp.',
    fl_sergeant: 'Permission to fall out, Captain. Permanently. I’ll be at camp.'
  };
  const SULK = {
    sylvara: ['I am still angry, {name}. Trees are slow to forgive. So am I.'],
    durin: ['Still sore, wizard. A grudge wants settling, not ignoring.'],
    partner: ['Not yet. I’m still thinking about it.'],
    any: ['Not yet, Captain.', 'I’m not ready to walk with you again.']
  };
  const BACK = {
    sylvara: 'Very well. The wood forgives, in time. So do I.',
    durin: 'Grudge settled. Don’t make me open another.',
    partner: 'Fine. Fine! But you’re buying the pies.',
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
    }
  ];
  // ── Interjections (BG2-style): a companion in your party speaks up when you talk to someone else, or when
  // something happens in front of them. Data, as banter is:
  //   id     unique and never changed (each is heard once a game; the save keeps the ids heard)
  //   who    the companion it belongs to (must be in your party)
  //   at     where it can come in, any of:
  //            'role:<npc role>'  talking to that person on the map (the role in the map's npcs)
  //            '<topic>'          a story's dialog that names a topic (api.topic(tag) before it, e.g. the Front
  //                               Lines' 'brief:<mission id>', 'aside:<id>', 'after:<id>', 'quake')
  //            'arrive:<map id>'  walking into that map: said in speech bubbles over the party, not in the box
  //   when   optional, as banter's: {place, after, night}, plus `with` (another companion who must be there too)
  //   lines  [[who, text]]: who is a companion key, 'them' (the person you're talking to, in their own name and
  //          face) or 'you'; {name} is your wizard, {partner} Wil or Nell. In the box the lines come as extra pages
  //          after what was said, each with its speaker's face, and the choices come after them.
  const INTERJECT = [
    // ── Sylvara ──
    {
      id: 'syl_agathe',
      who: 'sylvara',
      at: ['role:agathe'],
      lines: [
        ['sylvara', 'Agathe. You still put too much yarrow in everything.'],
        ['them', 'And you still come in without knocking, Warden. Sit down before you fall down.'],
        ['sylvara', 'She posted my letter. I owe her a good deal of yarrow.']
      ]
    },
    {
      id: 'syl_furs',
      who: 'sylvara',
      at: ['role:hm_furs'],
      lines: [
        ['sylvara', 'Varg pelts. Deer and marten. No wolf among them.'],
        ['them', 'A Varg does not sell his cousins, elf-woman.'],
        ['sylvara', 'No. The Varg in my wood would say the same. Good.']
      ]
    },
    {
      id: 'syl_elder',
      who: 'sylvara',
      at: ['role:elf_elder'],
      lines: [
        ['them', 'You brought the wizard home, Sylvara. Is the wood to have its Warden back?'],
        ['sylvara', 'Not yet, Eldest. The wood is well. The wizard is not finished.']
      ]
    },
    {
      id: 'syl_healer',
      who: 'sylvara',
      at: ['role:elf_healer'],
      lines: [
        ['sylvara', 'Essyllt mended me after the last fire. It took a winter.'],
        ['them', 'Two winters. You kept walking out to look at the trees.']
      ]
    },
    {
      id: 'syl_aurelia',
      who: 'sylvara',
      at: ['role:aurelia'],
      lines: [
        ['sylvara', 'You read what is coming. Does it ever tell you to wait?'],
        ['them', 'Never. It only ever says “soon”.'],
        ['sylvara', 'Then it is like a young tree.']
      ]
    },
    {
      id: 'syl_keeper',
      who: 'sylvara',
      at: ['role:keeper'],
      lines: [
        ['sylvara', 'So many books. The oldest of them is younger than the oak by my door.'],
        ['them', 'Madam, please do not lean on the shelves.']
      ]
    },
    {
      id: 'syl_vigdis',
      who: 'sylvara',
      at: ['role:gd_varmagus'],
      lines: [
        [
          'sylvara',
          'A Varg who sings to the sea. The ones in my wood sing to the moon, and only when they are hungry.'
        ],
        ['them', 'The sea is always hungry, elf. So I sing every day.']
      ]
    },
    {
      id: 'syl_badgers',
      who: 'sylvara',
      at: ['role:am_badgermaster'],
      lines: [
        ['sylvara', 'You keep badgers the way we keep the deer. Close, and not too close.'],
        ['them', 'Close enough to muck out, mistress. That’s the whole secret.']
      ]
    },
    {
      id: 'syl_crake',
      who: 'sylvara',
      at: ['role:gd_crake'],
      lines: [
        ['sylvara', 'A ship is only a tree that has been taught to float.'],
        ['them', 'Then the Kittiwake was taught by a drunk, lady. She floats all the same.']
      ]
    },
    {
      id: 'syl_thessaly',
      who: 'sylvara',
      at: ['role:thessaly'],
      lines: [
        ['sylvara', 'Your house was old when I first came to Gilden. It had better manners then.'],
        ['them', 'So did Gilden, Warden. I mean to teach it some again.']
      ]
    },
    // ── Durin ──
    {
      id: 'dur_torvi',
      who: 'durin',
      at: ['role:hm_smith'],
      lines: [
        ['durin', 'Torvi. You gave the wizard my letter.'],
        ['them', 'You said it was urgent. You never say that.'],
        ['durin', 'Aye. Well. It was. Don’t tell anyone.']
      ]
    },
    {
      id: 'dur_grimma',
      who: 'durin',
      at: ['role:hm_tin'],
      lines: [
        ['them', 'Durin of Stonedeep. Coldforge still has your tally, you know. Three kegs.'],
        ['durin', 'Two. The third was flat. Put it in your ledger.']
      ]
    },
    {
      id: 'dur_thane',
      who: 'durin',
      at: ['role:am_thane'],
      lines: [
        ['durin', 'Thane.'],
        ['them', 'Durin. The Delve is talked of in the hall. Some of it is even true.'],
        ['durin', 'The good bits. The wizard did the rest.']
      ]
    },
    {
      id: 'dur_rider',
      who: 'durin',
      at: ['role:am_rider'],
      lines: [
        ['durin', 'I rode a badger once. Once.'],
        ['them', 'I heard. The badger still talks about it.']
      ]
    },
    {
      id: 'dur_grozdak',
      who: 'durin',
      at: ['role:gd_ashmagus'],
      lines: [
        ['durin', 'Forge-fists. Hm. Who taught you to temper?'],
        ['them', 'My mother. On my knuckles.'],
        ['durin', 'Good teacher.']
      ]
    },
    {
      id: 'dur_ashcombe',
      who: 'durin',
      at: ['role:gd_ashcombe', 'role:hm_factor'],
      lines: [
        ['durin', 'Ashcombe buys Anvilfells ore at a crown a cart and sells the iron for six.'],
        ['durin', 'I know a thing or two about grudges, wizard. I’m writing this one down.']
      ]
    },
    {
      id: 'dur_coyle',
      who: 'durin',
      at: ['role:dealer'],
      lines: [
        ['durin', 'Four shillings for spill? It’s worth ten in the deep.'],
        ['them', 'Then take it to the deep, master dwarf. This is a market.']
      ]
    },
    {
      id: 'dur_keeper',
      who: 'durin',
      at: ['role:keeper'],
      lines: [
        ['durin', 'Your Cabinet upstairs. That bit of Greyhorn galestone is labelled wrong.'],
        ['them', 'Is it? Oh dear. Would you write me a note?'],
        ['durin', 'In stone. Paper doesn’t last.']
      ]
    },
    {
      id: 'dur_elder',
      who: 'durin',
      at: ['role:elf_elder'],
      lines: [
        ['them', 'A dwarf under the Heart Tree. The wood has not seen that in a long time.'],
        ['durin', 'Nice tree. Bad roof.']
      ]
    },
    // ── Wil / Nell, your partner ──
    {
      id: 'ptn_porter',
      who: 'partner',
      at: ['role:porter'],
      lines: [
        ['them', 'Ashby. Thought we’d seen the last of you.'],
        ['partner', 'Everyone keeps saying that. I’m starting to take it personally.']
      ]
    },
    {
      id: 'ptn_tutor',
      who: 'partner',
      at: ['role:tutor'],
      lines: [
        ['partner', 'Dr Penhallow. About last term. About Dr Ashgrove.'],
        ['them', 'We do not need to speak of it, Ashby. You came back. That is what I wrote in the register.']
      ]
    },
    {
      id: 'ptn_keeper',
      who: 'partner',
      at: ['role:keeper'],
      lines: [
        ['partner', 'Mr Quill, I never brought back that book on tides.'],
        ['them', 'I know. I have been waiting with great patience and a small fine.']
      ]
    },
    {
      id: 'ptn_fizzwick',
      who: 'partner',
      at: ['role:fizzwick'],
      lines: [
        ['partner', 'Is the bottled Echo still on the top shelf? It used to watch me.'],
        ['them', 'They all watch you, Ashby. That is the fun of them.']
      ]
    },
    {
      id: 'ptn_weizan',
      who: 'partner',
      at: ['role:weizan'],
      lines: [
        ['them', 'Ashby. Your Guard still drops when you’re tired.'],
        ['partner', 'Only when I’m tired. Which is always.']
      ]
    },
    {
      id: 'ptn_fancy',
      who: 'partner',
      at: ['role:fancy'],
      lines: [
        ['partner', 'Oh, not the Boxing Club. I got hit by Hobbes in first week and saw three of {name}.'],
        ['them', 'And which one did you hit back, Ashby?'],
        ['partner', 'The middle one. It was the wall.']
      ]
    },
    {
      id: 'ptn_pies',
      who: 'partner',
      at: ['role:hm_pies'],
      lines: [
        ['partner', 'Mum makes a better pork pie. Don’t tell her I said that.'],
        ['them', 'Your mum’s not here, dearie. Two for a penny.'],
        ['partner', 'Brilliant. Four, then.']
      ]
    },
    {
      id: 'ptn_aurelia',
      who: 'partner',
      at: ['role:aurelia'],
      lines: [
        ['partner', 'Can you see Clemency? In the Wound. Is she still… there?'],
        ['them', 'I see a light in the water. I cannot tell you whose. I’m sorry.'],
        ['partner', 'No. That’s… that’s something. Thanks.']
      ]
    },
    {
      id: 'ptn_sky',
      who: 'partner',
      at: ['role:gd_sky'],
      lines: [
        ['partner', 'An airship. A real one. Can we just look at it? For a bit?'],
        ['them', 'Looking’s free, miss. Standing on the gangway is a shilling.']
      ]
    },
    // ── arriving somewhere (speech bubbles) ──
    {
      id: 'syl_gilden',
      who: 'sylvara',
      at: ['arrive:gilden'],
      lines: [['sylvara', 'Everyone here is counting something. Even the gulls.']]
    },
    {
      id: 'syl_anvilmoot',
      who: 'sylvara',
      at: ['arrive:anvilmoot'],
      lines: [['sylvara', 'Stone all the way up. Not one tree. They must miss them and not know it.']]
    },
    {
      id: 'syl_cinder',
      who: 'sylvara',
      at: ['arrive:cindergate'],
      lines: [['sylvara', 'This was a street with limes along it. I can smell where their roots were.']]
    },
    {
      id: 'dur_gilden',
      who: 'durin',
      at: ['arrive:gilden'],
      lines: [['durin', 'Painted houses. Fine. Who cut that stone? Not well.']]
    },
    {
      id: 'dur_anvilmoot',
      who: 'durin',
      at: ['arrive:anvilmoot'],
      lines: [['durin', 'Anvilmoot. Look at that gate, wizard. That’s work.']]
    },
    {
      id: 'dur_elfhome',
      who: 'durin',
      at: ['arrive:elfhome'],
      lines: [['durin', 'Houses in trees. They’ll fall down. Give it a thousand years.']]
    },
    {
      id: 'ptn_hollowmere',
      who: 'partner',
      at: ['arrive:hollowmere'],
      lines: [['partner', 'Hollowmere! Mum said never to come here. Mum’s not here.']]
    },
    {
      id: 'ptn_elfhome',
      who: 'partner',
      at: ['arrive:elfhome'],
      lines: [['partner', 'They live in the trees. Actually in them. I’m never going home.']]
    },
    {
      id: 'ptn_cinder',
      who: 'partner',
      at: ['arrive:cindergate'],
      lines: [['partner', 'Clemency’s somewhere past that wall. Further in. Come on.']]
    },
    {
      id: 'spk_holdings',
      who: 'fl_speaker',
      at: ['arrive:tusk_march'],
      lines: [
        [
          'fl_speaker',
          'That field is Long Furrow. That one is Old Sow’s Acre. Every field here has a name, Captain. Learn them.'
        ]
      ]
    },
    {
      id: 'wdn_scrub',
      who: 'fl_warden',
      at: ['arrive:tusk_scrub'],
      lines: [
        [
          'fl_warden',
          'Hollin fought here, and gave the scrub back to the boars. Walk quietly. They remember.'
        ]
      ]
    },
    {
      id: 'rue_marches',
      who: 'fl_hedgewitch',
      at: ['arrive:hallow_march'],
      lines: [
        [
          'fl_hedgewitch',
          'Sedgecombe’s that way, love. I’ll not look at it. You look for me, and tell me the chapel still stands.'
        ]
      ]
    },
    {
      id: 'corra_pass',
      who: 'fl_corra',
      at: ['arrive:spine_pass'],
      lines: [
        ['fl_corra', 'The Low Pass. Too much sky. Walk where the dust is swept and you will live. Mostly.']
      ]
    },
    // ── the Front Lines (topics from js/front_lines.js) ──
    {
      id: 'mal_trucestone',
      who: 'mal',
      at: ['after:trucestone'],
      lines: [['mal', 'A stone holds a truce as well as a man does, Captain. Until someone needs it not to.']]
    },
    {
      id: 'mal_nettle',
      who: 'mal',
      at: ['after:sedgecombe'],
      lines: [
        [
          'mal',
          'The girl is a weapon whether anyone wants her to be or not. Someone will use her. Better it was us.'
        ]
      ]
    },
    {
      id: 'mal_cart',
      who: 'mal',
      at: ['after:witchroad'],
      lines: [['mal', 'Three trained mages. Worth a company. Think before you open that lock.']]
    },
    {
      id: 'mal_runestair',
      who: 'mal',
      at: ['after:runestair'],
      lines: [
        [
          'mal',
          'He’ll not hear it from you, Captain. He’ll not hear it from me either. Say it anyway, if you must.'
        ]
      ]
    },
    {
      id: 'mal_reckoning',
      who: 'mal',
      at: ['aside:reckoning'],
      lines: [
        ['mal', 'Sallow. I wondered when. Leave him to me if you like, Captain. I’ve wanted to for years.']
      ]
    },
    {
      id: 'fred_runestair',
      who: 'frederick',
      at: ['brief:runestair'],
      lines: [
        [
          'frederick',
          '“A primitive superstition.” How charming. I can feel those runes from here, Captain. Someone very clever cut them.'
        ]
      ]
    },
    {
      id: 'fred_corra',
      who: 'frederick',
      at: ['after:ambush'],
      lines: [
        [
          'frederick',
          'A trap-warden. She knows every rune on this mountain. Hanging her is waste, Captain. Keeping her is power.'
        ]
      ]
    },
    {
      id: 'fred_reckoning',
      who: 'frederick',
      at: ['aside:reckoning'],
      lines: [
        [
          'frederick',
          'Look at him, clutching his little staff. The Creed is a ladder, Captain. He has just fallen off it.'
        ]
      ]
    },
    {
      id: 'quist_scree',
      who: 'fl_staffmaker',
      at: ['after:scree'],
      lines: [
        [
          'fl_staffmaker',
          'That rune. Somebody cut it with a cold chisel and a lot of patience. I know that kind of work. I know what it costs.'
        ]
      ]
    },
    {
      id: 'quist_runestair',
      who: 'fl_staffmaker',
      at: ['brief:runestair'],
      lines: [
        [
          'fl_staffmaker',
          'Every one of those marks is somebody’s craft, Captain. They don’t carve them for show. Step where I step.'
        ]
      ]
    },
    {
      id: 'quist_reckoning',
      who: 'fl_staffmaker',
      at: ['aside:reckoning'],
      lines: [
        [
          'fl_staffmaker',
          'That staff. See the wire round the grip? Mine. I can tell you where it’s weak, Captain. Under the third band.'
        ]
      ]
    },
    {
      id: 'sgt_cart',
      who: 'fl_sergeant',
      at: ['after:witchroad'],
      lines: [
        [
          'fl_sergeant',
          'The boy in the cart’s about Pip’s age, Captain. Just saying. The lads are looking at you.'
        ]
      ]
    },
    {
      id: 'sgt_causeway',
      who: 'fl_sergeant',
      at: ['brief:causeway'],
      lines: [
        [
          'fl_sergeant',
          'Three abreast on a causeway, at night, under crossbows. Grand. I’ll tell the lads it’s a promotion.'
        ]
      ]
    },
    {
      id: 'sgt_quake',
      who: 'fl_sergeant',
      at: ['quake'],
      lines: [
        [
          'fl_sergeant',
          'I had mates in that column, Captain. Half the cooks. All the mules. Don’t let him put it on you.'
        ]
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
  const ijById = {};
  INTERJECT.forEach(e => (ijById[e.id] = e));
  // the interjection for this moment: ctx {present: [keys], tags: [what's happening], place, after, night},
  // heard {id: 1}. The first in the list that fits and hasn't been heard.
  function interject(ctx, heard) {
    const present = ctx.present || [],
      tags = ctx.tags || [];
    for (const e of INTERJECT) {
      if (heard && heard[e.id]) continue;
      if (!present.includes(e.who)) continue;
      if (!e.at.some(a => tags.includes(a))) continue;
      const w = e.when || {};
      if (w.with && !present.includes(w.with)) continue;
      if (!fits(e, ctx)) continue;
      return e;
    }
    return null;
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
    INTERJECT,
    interject,
    interjection: id => ijById[id] || null,
    pick
  };
})();
