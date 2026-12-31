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
  const dlg = Dialogue.book('companions'); // the words: dialogue/companions.md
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
      syl_licence: 1, // Sylvara's quest (js/explore_sylvara.js)
      dur_bones: 1, // Durin's quest (js/explore_durin.js)
      dur_kael: 1,
      dur_burnt: -1,
      theft: -1,
      house_kind: 1,
      house_cruel: -1,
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
      syl_burnt: 1, // Sylvara's quest (js/explore_sylvara.js)
      syl_unbinding: 1,
      theft: -1,
      house_kind: 1,
      house_cruel: -1,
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
      syl_unbinding: 1, // Sylvara's quest (js/explore_sylvara.js)
      dur_bones: 1, // Durin's quest (js/explore_durin.js)
      dur_kael: 1,
      syl_burnt: -1,
      theft: -1,
      house_kind: 1,
      house_cruel: -1,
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
      syl_burnt: 1, // Sylvara's quest (js/explore_sylvara.js)
      syl_licence: 2,
      dur_kael: 1, // Durin's quest (js/explore_durin.js)
      dur_burnt: 1,
      theft: 1,
      house_cruel: -1, // unkindness with no profit in it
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
      theft: 1,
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
    kazt: {
      mercy: 1,
      zeal: -1,
      crew: 1,
      theft: -1,
      house_kind: 1,
      house_cruel: -1,
      heart_bound: 1,
      heart_sealed: 1,
      heart_slain: -1,
      gilden_ashcombe: 1
    },
    ponn: {
      mercy: 1,
      zeal: -1,
      crew: 1,
      house_kind: 1,
      forest_song: 1,
      dur_kael: 1,
      thessaly_ledger: 1,
      fl_turncoat: 2,
      fl_chains: -3,
      fl_newchains: -2
    },
    iestyn: {
      mercy: 1,
      zeal: -1,
      theft: -1,
      house_kind: 1,
      forest_song: 2,
      forest_endures: 1,
      forest_fallen: -2,
      gilden_quarrender: -2,
      syl_unbinding: 2,
      syl_burnt: -1,
      syl_bound: -1
    },
    my_badger: { crew: 1, house_kind: 1, house_cruel: -1 },
    fl_sergeant: { zeal: -1, crew: 1, fl_concord: 1 }
  };
  const taste = (key, tag) => (TASTES[key] || {})[tag] || 0;

  // what they say when they notice (a few words after "Malachar approves."): by tag, else by approve / disapprove
  const REACT = {
    sylvara: {
      theft: dlg.list('REACT.sylvara.theft'),
      house_kind: dlg.list('REACT.sylvara.house_kind'),
      zeal: dlg.list('REACT.sylvara.zeal'),
      mercy: dlg.list('REACT.sylvara.mercy'),
      heart_slain: dlg.list('REACT.sylvara.heart_slain'),
      up: dlg.list('REACT.sylvara.up'),
      down: dlg.list('REACT.sylvara.down')
    },
    durin: {
      theft: dlg.list('REACT.durin.theft'),
      house_kind: dlg.list('REACT.durin.house_kind'),
      zeal: dlg.list('REACT.durin.zeal'),
      mercy: dlg.list('REACT.durin.mercy'),
      heart_bound: dlg.list('REACT.durin.heart_bound'),
      heart_slain: dlg.list('REACT.durin.heart_slain'),
      up: dlg.list('REACT.durin.up'),
      down: ['Hmph.']
    },
    partner: {
      theft: dlg.list('REACT.partner.theft'),
      zeal: dlg.list('REACT.partner.zeal'),
      mercy: dlg.list('REACT.partner.mercy'),
      up: dlg.list('REACT.partner.up'),
      down: dlg.list('REACT.partner.down')
    },
    thessaly: {
      theft: dlg.list('REACT.thessaly.theft'),
      mercy: dlg.list('REACT.thessaly.mercy'),
      heart_sealed: dlg.list('REACT.thessaly.heart_sealed'),
      heart_slain: dlg.list('REACT.thessaly.heart_slain'),
      forest_song: dlg.list('REACT.thessaly.forest_song'),
      up: dlg.list('REACT.thessaly.up'),
      down: dlg.list('REACT.thessaly.down')
    },
    mal: {
      zeal: dlg.list('REACT.mal.zeal'),
      mercy: dlg.list('REACT.mal.mercy'),
      up: dlg.list('REACT.mal.up'),
      down: dlg.list('REACT.mal.down')
    },
    frederick: {
      zeal: dlg.list('REACT.frederick.zeal'),
      mercy: dlg.list('REACT.frederick.mercy'),
      heart_slain: dlg.list('REACT.frederick.heart_slain'),
      up: ['Better.'],
      down: ['Wasted.']
    },
    fl_speaker: {
      zeal: dlg.list('REACT.fl_speaker.zeal'),
      mercy: dlg.list('REACT.fl_speaker.mercy'),
      up: ['Good.'],
      down: ['No.']
    },
    fl_warden: {
      zeal: dlg.list('REACT.fl_warden.zeal'),
      mercy: dlg.list('REACT.fl_warden.mercy'),
      up: dlg.list('REACT.fl_warden.up'),
      down: ['Hm.']
    },
    fl_staffmaker: {
      zeal: dlg.list('REACT.fl_staffmaker.zeal'),
      mercy: dlg.list('REACT.fl_staffmaker.mercy'),
      up: ['Good.'],
      down: dlg.list('REACT.fl_staffmaker.down')
    },
    fl_hedgewitch: {
      zeal: dlg.list('REACT.fl_hedgewitch.zeal'),
      mercy: dlg.list('REACT.fl_hedgewitch.mercy'),
      up: ['Good.'],
      down: dlg.list('REACT.fl_hedgewitch.down')
    },
    red_tusk: {
      zeal: dlg.list('REACT.red_tusk.zeal'),
      mercy: dlg.list('REACT.red_tusk.mercy'),
      up: dlg.list('REACT.red_tusk.up'),
      down: dlg.list('REACT.red_tusk.down')
    },
    kazt: {
      zeal: dlg.list('REACT.kazt.zeal'),
      mercy: dlg.list('REACT.kazt.mercy'),
      up: dlg.list('REACT.kazt.up'),
      down: dlg.list('REACT.kazt.down')
    },
    ponn: {
      zeal: dlg.list('REACT.ponn.zeal'),
      mercy: dlg.list('REACT.ponn.mercy'),
      up: dlg.list('REACT.ponn.up'),
      down: dlg.list('REACT.ponn.down')
    },
    iestyn: {
      zeal: dlg.list('REACT.iestyn.zeal'),
      mercy: dlg.list('REACT.iestyn.mercy'),
      up: dlg.list('REACT.iestyn.up'),
      down: dlg.list('REACT.iestyn.down')
    },
    my_badger: {
      up: dlg.list('REACT.my_badger.up'),
      down: dlg.list('REACT.my_badger.down')
    },
    fl_corra: {
      zeal: dlg.list('REACT.fl_corra.zeal'),
      mercy: dlg.list('REACT.fl_corra.mercy'),
      up: ['Good.'],
      down: ['No.']
    },
    fl_sergeant: {
      zeal: dlg.list('REACT.fl_sergeant.zeal'),
      up: dlg.list('REACT.fl_sergeant.up'),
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
      thanks: dlg.list('GIFTS.sylvara.thanks')
    },
    durin: {
      likes: ['ale', 'spill:earth', 'spill:fire'],
      thanks: dlg.list('GIFTS.durin.thanks')
    },
    partner: {
      likes: ['ale', 'spill:water', 'potion'],
      thanks: dlg.list('GIFTS.partner.thanks')
    },
    thessaly: {
      likes: ['spill:arcane', 'spill:water', 'ale'],
      thanks: dlg.list('GIFTS.thessaly.thanks')
    },
    mal: {
      likes: ['spill:dark', 'spill:fire'],
      thanks: dlg.list('GIFTS.mal.thanks')
    },
    frederick: {
      likes: ['spill:dark', 'spill:fire', 'spill:arcane'],
      thanks: dlg.list('GIFTS.frederick.thanks')
    },
    fl_speaker: { likes: ['spill:earth', 'ale'], thanks: dlg.list('GIFTS.fl_speaker.thanks') },
    fl_warden: { likes: ['potion', 'ale'], thanks: dlg.list('GIFTS.fl_warden.thanks') },
    fl_staffmaker: {
      likes: ['spill:arcane', 'spill:lightning'],
      thanks: dlg.list('GIFTS.fl_staffmaker.thanks')
    },
    fl_hedgewitch: {
      likes: ['potion', 'spill:water'],
      thanks: dlg.list('GIFTS.fl_hedgewitch.thanks')
    },
    fl_corra: { likes: ['spill:earth', 'spill:dark'], thanks: dlg.list('GIFTS.fl_corra.thanks') },
    red_tusk: { likes: ['ale', 'spill:fire'], thanks: dlg.list('GIFTS.red_tusk.thanks') },
    kazt: { likes: ['ale', 'potion'], thanks: dlg.list('GIFTS.kazt.thanks') },
    ponn: { likes: ['ale', 'spill:water', 'spill:earth'], thanks: dlg.list('GIFTS.ponn.thanks') },
    iestyn: { likes: ['spill:air', 'spill:lightning'], thanks: dlg.list('GIFTS.iestyn.thanks') },
    my_badger: { likes: ['spill:earth', 'ale'], thanks: dlg.list('GIFTS.my_badger.thanks') },
    fl_sergeant: { likes: ['ale', 'potion'], thanks: dlg.list('GIFTS.fl_sergeant.thanks') }
  };

  // walking out, and being found again
  const LEAVE = {
    sylvara: dlg('LEAVE.sylvara'),
    durin: dlg('LEAVE.durin'),
    partner: dlg('LEAVE.partner'),
    thessaly: dlg('LEAVE.thessaly'),
    mal: dlg('LEAVE.mal'),
    frederick: dlg('LEAVE.frederick'),
    fl_speaker: dlg('LEAVE.fl_speaker'),
    fl_warden: dlg('LEAVE.fl_warden'),
    fl_staffmaker: dlg('LEAVE.fl_staffmaker'),
    fl_hedgewitch: dlg('LEAVE.fl_hedgewitch'),
    fl_corra: dlg('LEAVE.fl_corra'),
    red_tusk: dlg('LEAVE.red_tusk'),
    kazt: dlg('LEAVE.kazt'),
    ponn: dlg('LEAVE.ponn'),
    iestyn: dlg('LEAVE.iestyn'),
    my_badger: dlg('LEAVE.my_badger'),
    fl_sergeant: dlg('LEAVE.fl_sergeant')
  };
  const SULK = {
    sylvara: dlg.list('SULK.sylvara'),
    durin: dlg.list('SULK.durin'),
    partner: dlg.list('SULK.partner'),
    thessaly: dlg.list('SULK.thessaly'),
    any: dlg.list('SULK.any')
  };
  const BACK = {
    sylvara: dlg('BACK.sylvara'),
    durin: dlg('BACK.durin'),
    partner: dlg('BACK.partner'),
    thessaly: dlg('BACK.thessaly'),
    any: dlg('BACK.any')
  };

  // ── banter: pair threads, in order ──
  // { a, b, when: {place, after, night}, lines: [[who, text], …] }; a pair's thread is its entries in this order
  const BANTER = [
    // Durin and Sylvara: stone and root, a grudging respect
    {
      a: 'durin',
      b: 'sylvara',
      lines: [
        ['durin', dlg('BANTER.durin-sylvara-1.your-trees-crack-stone-you')],
        ['sylvara', dlg('BANTER.durin-sylvara-1.and-your-stone-outlives-every')],
        ['durin', dlg('BANTER.durin-sylvara-1.hmph-mines-quicker')]
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { place: ['ruins', 'wound', 'drowned', 'wrenford', 'hollowmere', 'gilden', 'anvilmoot'] },
      lines: [
        ['sylvara', dlg('BANTER.durin-sylvara-2.you-keep-touching-the-walls')],
        ['durin', dlg('BANTER.durin-sylvara-2.reading-them-this-one-was')],
        ['sylvara', dlg('BANTER.durin-sylvara-2.you-can-tell-that-from')],
        ['durin', dlg('BANTER.durin-sylvara-2.same-as-you-can-tell')],
        ['sylvara', dlg('BANTER.durin-sylvara-2.yes-i-suppose-you-can')]
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      lines: [
        ['durin', dlg('BANTER.durin-sylvara-3.elf-what-do-you-drink')],
        ['sylvara', dlg('BANTER.durin-sylvara-3.dew-at-dawn-spring-water')],
        ['durin', dlg('BANTER.durin-sylvara-3.once-in-six-hundred-years')],
        ['sylvara', dlg('BANTER.durin-sylvara-3.it-was-very-good-mead')]
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { after: 'fight' },
      lines: [
        ['sylvara', dlg('BANTER.durin-sylvara-4.you-stood-in-front-of')],
        ['durin', dlg('BANTER.durin-sylvara-4.you-were-in-the-way')],
        ['sylvara', dlg('BANTER.durin-sylvara-4.you-were-in-front-of')],
        ['durin', dlg('BANTER.durin-sylvara-4.dont-tell-anyone')]
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { night: true },
      lines: [
        ['sylvara', dlg('BANTER.durin-sylvara-5.when-you-go-back-under')],
        ['durin', dlg('BANTER.durin-sylvara-5.no-aye-bits-of-it')],
        ['sylvara', dlg('BANTER.durin-sylvara-5.when-i-go-back-under')],
        ['durin', dlg('BANTER.durin-sylvara-5.deal')]
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      lines: [
        ['sylvara', dlg('BANTER.durin-sylvara-6.your-book')],
        ['durin', dlg('BANTER.durin-sylvara-6.debts')],
        ['sylvara', dlg('BANTER.durin-sylvara-6.i-owe')],
        ['durin', dlg('BANTER.durin-sylvara-6.how-long')],
        ['sylvara', dlg('BANTER.durin-sylvara-6.years')],
        ['durin', dlg('BANTER.durin-sylvara-6.interest')]
      ]
    },
    {
      a: 'durin',
      b: 'sylvara',
      when: { after: 'fight' },
      lines: [
        ['durin', dlg('BANTER.durin-sylvara-7.leaf')],
        ['sylvara', dlg('BANTER.durin-sylvara-7.it-is-oak')],
        ['durin', dlg('BANTER.durin-sylvara-7.take-it-out')],
        ['sylvara', dlg('BANTER.durin-sylvara-7.it-likes-you')],
        ['durin', dlg('BANTER.durin-sylvara-7.one-day')]
      ]
    },
    // Wil / Nell and Sylvara
    {
      a: 'partner',
      b: 'sylvara',
      lines: [
        ['partner', dlg('BANTER.partner-sylvara-1.is-it-true-elves-dont')],
        ['sylvara', dlg('BANTER.partner-sylvara-1.we-sleep-we-simply-do')],
        ['partner', dlg('BANTER.partner-sylvara-1.i-dont-snore')],
        ['sylvara', dlg('BANTER.partner-sylvara-1.the-owls-of-elfhome-would')]
      ]
    },
    {
      a: 'partner',
      b: 'sylvara',
      when: { place: ['drowned', 'wound', 'ruins'] },
      lines: [
        ['sylvara', dlg('BANTER.partner-sylvara-2.you-keep-looking-at-the')],
        ['partner', dlg('BANTER.partner-sylvara-2.my-sister-clemency-shes-somewhere')],
        ['sylvara', dlg('BANTER.partner-sylvara-2.then-we-will-look-with')],
        ['partner', dlg('BANTER.partner-sylvara-2.thanks-really')]
      ]
    },
    {
      a: 'partner',
      b: 'sylvara',
      lines: [
        ['partner', dlg('BANTER.partner-sylvara-3.how-do-you-stay-so')],
        ['sylvara', dlg('BANTER.partner-sylvara-3.i-am-not-calm-i')],
        ['partner', dlg('BANTER.partner-sylvara-3.brilliant-so-i-just-have')],
        ['sylvara', dlg('BANTER.partner-sylvara-3.five-hundred-and-eighty-one')]
      ]
    },
    // Wil / Nell and Durin
    {
      a: 'durin',
      b: 'partner',
      lines: [
        ['partner', dlg('BANTER.durin-partner-1.can-you-teach-me-a')],
        ['durin', dlg('BANTER.durin-partner-1.runes-arent-taught-theyre-earned')],
        ['partner', dlg('BANTER.durin-partner-1.fine-how-do-i-earn')],
        ['durin', dlg('BANTER.durin-partner-1.carry-my-pack-to-the')],
        ['partner', dlg('BANTER.durin-partner-1.thats-not-how-runes-work')],
        ['durin', dlg('BANTER.durin-partner-1.try-it-and-see')]
      ]
    },
    {
      a: 'durin',
      b: 'partner',
      when: { place: ['tavern', 'road'] },
      lines: [
        ['durin', dlg('BANTER.durin-partner-2.your-round')],
        ['partner', dlg('BANTER.durin-partner-2.i-was-a-student-im')],
        ['durin', dlg('BANTER.durin-partner-2.then-ill-pay-once-write')],
        ['partner', dlg('BANTER.durin-partner-2.im-writing-it-in-very')]
      ]
    },
    {
      a: 'durin',
      b: 'partner',
      when: { after: 'fight' },
      lines: [
        ['partner', dlg('BANTER.durin-partner-3.did-you-see-that-i')],
        ['durin', dlg('BANTER.durin-partner-3.you-hit-it-second-i')],
        ['partner', dlg('BANTER.durin-partner-3.im-counting-it')]
      ]
    },
    // Thessaly and Durin: paper money and honest scales
    {
      a: 'durin',
      b: 'thessaly',
      lines: [
        ['thessaly', dlg('BANTER.durin-thessaly-1.stonedeep-sells-its-ore-to')],
        ['durin', dlg('BANTER.durin-thessaly-1.ashcombes-scales-are-honest-four')],
        ['thessaly', dlg('BANTER.durin-thessaly-1.there-are-no-honest-scales')],
        ['durin', dlg('BANTER.durin-thessaly-1.then-ill-bring-my-own')]
      ]
    },
    {
      a: 'durin',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['durin', dlg('BANTER.durin-thessaly-2.paper-money-they-hand-you')],
        ['thessaly', dlg('BANTER.durin-thessaly-2.they-hand-you-a-promise')],
        ['durin', dlg('BANTER.durin-thessaly-2.and-whose-vault')],
        ['thessaly', dlg('BANTER.durin-thessaly-2.that-my-dear-dwarf-is')]
      ]
    },
    {
      a: 'durin',
      b: 'thessaly',
      when: { after: 'fight' },
      lines: [
        ['thessaly', dlg('BANTER.durin-thessaly-3.you-stood-between-me-and')],
        ['durin', dlg('BANTER.durin-thessaly-3.aye-you-owe-me')],
        ['thessaly', dlg('BANTER.durin-thessaly-3.i-always-pay-my-debts')],
        ['durin', dlg('BANTER.durin-thessaly-3.i-know-thats-why-i')]
      ]
    },
    // Thessaly and Sylvara: the price of everything and the value of nothing, or the other way round
    {
      a: 'sylvara',
      b: 'thessaly',
      lines: [
        ['thessaly', dlg('BANTER.sylvara-thessaly-1.what-is-a-heart-tree')],
        ['sylvara', dlg('BANTER.sylvara-thessaly-1.everything-nothing-it-is-not')],
        ['thessaly', dlg('BANTER.sylvara-thessaly-1.everything-is-for-sale-some')],
        ['sylvara', dlg('BANTER.sylvara-thessaly-1.then-you-will-never-be')]
      ]
    },
    {
      a: 'sylvara',
      b: 'thessaly',
      when: { night: true },
      lines: [
        ['sylvara', dlg('BANTER.sylvara-thessaly-2.you-do-not-sleep-well')],
        ['thessaly', dlg('BANTER.sylvara-thessaly-2.i-sleep-perfectly-i-simply')],
        ['sylvara', dlg('BANTER.sylvara-thessaly-2.since-the-ships')],
        ['thessaly', dlg('BANTER.sylvara-thessaly-2.since-the-ships-2')],
        ['sylvara', dlg('BANTER.sylvara-thessaly-2.then-i-will-keep-watch')]
      ]
    },
    {
      a: 'sylvara',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['sylvara', dlg('BANTER.sylvara-thessaly-3.every-ship-in-this-harbour')],
        ['thessaly', dlg('BANTER.sylvara-thessaly-3.and-every-forest-is-a')],
        ['sylvara', dlg('BANTER.sylvara-thessaly-3.no-but-you-said-it')]
      ]
    },
    // Thessaly and Wil / Nell: a gleaner's child and a fallen noble
    {
      a: 'partner',
      b: 'thessaly',
      lines: [
        ['partner', dlg('BANTER.partner-thessaly-1.so-youre-a-noble-like')],
        ['thessaly', dlg('BANTER.partner-thessaly-1.i-have-a-palace-it')],
        ['partner', dlg('BANTER.partner-thessaly-1.thats-still-more-palace-than')],
        ['thessaly', dlg('BANTER.partner-thessaly-1.for-now-one-day-i')],
        ['partner', dlg('BANTER.partner-thessaly-1.thats-a-plan')],
        ['thessaly', dlg('BANTER.partner-thessaly-1.that-is-the-plan')]
      ]
    },
    {
      a: 'partner',
      b: 'thessaly',
      when: { place: ['tavern', 'road'] },
      lines: [
        ['thessaly', dlg('BANTER.partner-thessaly-2.you-sold-spill-for-widow')],
        ['partner', dlg('BANTER.partner-thessaly-2.how-do-you-know-that')],
        ['thessaly', dlg('BANTER.partner-thessaly-2.i-know-everything-that-crosses')],
        ['partner', dlg('BANTER.partner-thessaly-2.she-what')],
        ['thessaly', dlg('BANTER.partner-thessaly-2.welcome-to-commerce')]
      ]
    },
    {
      a: 'partner',
      b: 'thessaly',
      when: { place: ['drowned', 'wound', 'ruins'] },
      lines: [
        ['partner', dlg('BANTER.partner-thessaly-3.you-lost-your-familys-ships')],
        ['thessaly', dlg('BANTER.partner-thessaly-3.no')],
        ['partner', dlg('BANTER.partner-thessaly-3.oh')],
        ['thessaly', dlg('BANTER.partner-thessaly-3.somebody-always-profits-find-who')],
        ['partner', dlg('BANTER.partner-thessaly-3.thats-actually-quite-frightening')],
        ['thessaly', dlg('BANTER.partner-thessaly-3.thank-you')]
      ]
    },
    // Thessaly and her bodyguards: she treats them badly and they grumble (the user's idea). Brask and Oddny
    // count as present whenever she's in your party (js/explore.js), so these play with her alone too.
    {
      a: 'brask',
      b: 'thessaly',
      lines: [
        ['brask', dlg('BANTER.brask-thessaly-1.my-lady-about-my-wages')],
        ['thessaly', dlg('BANTER.brask-thessaly-1.paid-to-the-end-of')],
        ['brask', dlg('BANTER.brask-thessaly-1.which-month')],
        ['thessaly', dlg('BANTER.brask-thessaly-1.a-future-one-have-faith')]
      ]
    },
    {
      a: 'oddny',
      b: 'thessaly',
      lines: [
        ['oddny', dlg('BANTER.oddny-thessaly-1.that-bandit-nearly-took-my')],
        ['thessaly', dlg('BANTER.oddny-thessaly-1.nearly-and-yet-here-it')],
        ['oddny', dlg('BANTER.oddny-thessaly-1.i-dont-think-thats-how')]
      ]
    },
    {
      a: 'brask',
      b: 'oddny',
      lines: [
        ['brask', dlg('BANTER.brask-oddny-1.she-docked-me-again')],
        ['oddny', dlg('BANTER.brask-oddny-1.what-for-this-time')],
        ['brask', dlg('BANTER.brask-oddny-1.breathing-loudly-in-her-presence')],
        ['oddny', dlg('BANTER.brask-oddny-1.you-do-breathe-loudly')],
        ['brask', dlg('BANTER.brask-oddny-1.im-a-varg-oddny-i')]
      ]
    },
    {
      a: 'brask',
      b: 'thessaly',
      when: { after: 'fight' },
      lines: [
        ['thessaly', dlg('BANTER.brask-thessaly-2.brask-you-were-slow')],
        ['brask', dlg('BANTER.brask-thessaly-2.i-was-stabbed-my-lady')],
        ['thessaly', dlg('BANTER.brask-thessaly-2.slowly-i-saw-it')]
      ]
    },
    {
      a: 'oddny',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['thessaly', dlg('BANTER.oddny-thessaly-2.oddny-smile-at-the-varenne')],
        ['oddny', dlg('BANTER.oddny-thessaly-2.double-what-you-pay-us')],
        ['thessaly', dlg('BANTER.oddny-thessaly-2.then-theyre-fools-to-be')],
        ['oddny', dlg('BANTER.oddny-thessaly-2.she-means-that-as-a')],
        ['brask', dlg('BANTER.oddny-thessaly-2.i-know-thats-the-worst')]
      ]
    },
    {
      a: 'brask',
      b: 'oddny',
      when: { place: ['tavern'] },
      lines: [
        ['oddny', dlg('BANTER.brask-oddny-2.shes-ordered-for-us')],
        ['brask', dlg('BANTER.brask-oddny-2.ale')],
        ['oddny', dlg('BANTER.brask-oddny-2.water-to-keep-you-sharp')],
        ['brask', dlg('BANTER.brask-oddny-2.shes-having-the-wine')],
        ['oddny', dlg('BANTER.brask-oddny-2.to-keep-her-sharp')]
      ]
    },
    {
      a: 'brask',
      b: 'thessaly',
      when: { night: true },
      lines: [
        ['thessaly', dlg('BANTER.brask-thessaly-3.brask-you-take-the-first')],
        ['brask', dlg('BANTER.brask-thessaly-3.and-you-my-lady')],
        ['thessaly', dlg('BANTER.brask-thessaly-3.i-take-the-credit-someone')]
      ]
    },
    {
      a: 'oddny',
      b: 'thessaly',
      when: { after: 'fight' },
      lines: [
        ['oddny', dlg('BANTER.oddny-thessaly-3.i-went-down-my-lady')],
        ['thessaly', dlg('BANTER.oddny-thessaly-3.you-always-do-its-the')],
        ['oddny', dlg('BANTER.oddny-thessaly-3.was-that-nearly-kind')],
        ['thessaly', dlg('BANTER.oddny-thessaly-3.dont-get-used-to-it')]
      ]
    },
    {
      a: 'brask',
      b: 'oddny',
      when: { place: ['ruins', 'wound', 'drowned'] },
      lines: [
        ['brask', dlg('BANTER.brask-oddny-3.if-she-gets-the-palace')],
        ['oddny', dlg('BANTER.brask-oddny-3.if-she-gets-the-palace-2')],
        ['brask', dlg('BANTER.brask-oddny-3.so-no')],
        ['oddny', dlg('BANTER.brask-oddny-3.so-shell-charge-us-interest')]
      ]
    },
    {
      a: 'brask',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['thessaly', dlg('BANTER.brask-thessaly-4.there-ashcombes-counting-house-one')],
        ['brask', dlg('BANTER.brask-thessaly-4.and-us-my-lady-will')],
        ['thessaly', dlg('BANTER.brask-thessaly-4.youll-get-a-uniform-brask')],
        ['brask', dlg('BANTER.brask-thessaly-4.can-i-eat-the-prestige')]
      ]
    },
    // the guards and the other companions: everyone has an opinion on the lady
    {
      a: 'brask',
      b: 'durin',
      lines: [
        ['durin', dlg('BANTER.brask-durin.your-lady-pays-you-lad')],
        ['brask', dlg('BANTER.brask-durin.in-promises')],
        ['durin', dlg('BANTER.brask-durin.in-the-anvilfells-wed-call')],
        ['brask', dlg('BANTER.brask-durin.could-you-a-big-one')]
      ]
    },
    {
      a: 'oddny',
      b: 'sylvara',
      lines: [
        ['sylvara', dlg('BANTER.oddny-sylvara.why-do-you-stay-with')],
        ['oddny', dlg('BANTER.oddny-sylvara.somebody-has-to-keep-her')],
        ['sylvara', dlg('BANTER.oddny-sylvara.and-when-she-does')],
        ['oddny', dlg('BANTER.oddny-sylvara.then-ill-have-to-think')]
      ]
    },
    {
      a: 'oddny',
      b: 'partner',
      lines: [
        ['partner', dlg('BANTER.oddny-partner.is-she-always-like-this')],
        ['oddny', dlg('BANTER.oddny-partner.like-what')],
        ['partner', dlg('BANTER.oddny-partner.like-shes-about-to-sell')],
        ['oddny', dlg('BANTER.oddny-partner.no-sometimes-shes-asleep')]
      ]
    },
    // Malachar and Corra: he'd have hanged her
    {
      a: 'fl_corra',
      b: 'mal',
      lines: [
        ['mal', dlg('BANTER.fl_corra-mal-1.the-prefect-wanted-you-swinging')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-1.i-know-i-heard-him')],
        ['mal', dlg('BANTER.fl_corra-mal-1.i-would-have-tied-the')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-1.then-i-am-glad-your')]
      ]
    },
    {
      a: 'fl_corra',
      b: 'mal',
      when: { place: ['march'] },
      lines: [
        ['fl_corra', dlg('BANTER.fl_corra-mal-2.your-dominion-builds-in-brass')],
        ['mal', dlg('BANTER.fl_corra-mal-2.our-dominion-builds-in-brass')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-2.and-which-is-it-short')],
        ['mal', dlg('BANTER.fl_corra-mal-2.neither-while-im-watching')]
      ]
    },
    {
      a: 'fl_corra',
      b: 'mal',
      when: { after: 'fight' },
      lines: [
        ['mal', dlg('BANTER.fl_corra-mal-3.you-fight-well-for-a')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-3.you-fight-well-for-a-2')],
        ['mal', dlg('BANTER.fl_corra-mal-3.was-that-a-compliment')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-3.no')]
      ]
    },
    {
      a: 'fl_corra',
      b: 'mal',
      lines: [
        ['mal', dlg('BANTER.fl_corra-mal-4.i-dont-trust-you')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-4.good-trust-is-how-my')],
        ['mal', dlg('BANTER.fl_corra-mal-4.then-we-understand-each-other')],
        ['fl_corra', dlg('BANTER.fl_corra-mal-4.we-do-not-but-we')]
      ]
    },
    // Wil / Nell and Frederick: power at any price, and someone who saw what the Wound does
    {
      a: 'frederick',
      b: 'partner',
      lines: [
        ['frederick', dlg('BANTER.frederick-partner-1.water-magic-pleasant-useful-for')],
        ['partner', dlg('BANTER.frederick-partner-1.i-saw-what-the-wound')],
        ['frederick', dlg('BANTER.frederick-partner-1.it-ate-the-weak-ones')],
        ['partner', dlg('BANTER.frederick-partner-1.it-ate-my-sister')],
        ['frederick', dlg('BANTER.frederick-partner-1.then-she-wanted-something-thats')]
      ]
    },
    {
      a: 'frederick',
      b: 'partner',
      lines: [
        ['partner', dlg('BANTER.frederick-partner-2.why-do-you-serve-them')],
        ['frederick', dlg('BANTER.frederick-partner-2.belief-is-for-people-who')],
        ['partner', dlg('BANTER.frederick-partner-2.and-yours-is')],
        ['frederick', dlg('BANTER.frederick-partner-2.everything-theyll-let-me-take')]
      ]
    },
    {
      a: 'frederick',
      b: 'partner',
      when: { after: 'fight' },
      lines: [
        ['frederick', dlg('BANTER.frederick-partner-3.you-held-back-i-saw')],
        ['partner', dlg('BANTER.frederick-partner-3.i-didnt-want-to-kill')],
        ['frederick', dlg('BANTER.frederick-partner-3.one-day-that-will-cost')],
        ['partner', dlg('BANTER.frederick-partner-3.then-ill-owe-it-better')]
      ]
    },
    // the Spirit-Speaker and the staff-maker: two kinds of magic nobody taught in a university
    {
      a: 'fl_speaker',
      b: 'fl_staffmaker',
      lines: [
        ['fl_staffmaker', dlg('BANTER.fl_speaker-fl_staffmaker-1.who-taught-you')],
        ['fl_speaker', dlg('BANTER.fl_speaker-fl_staffmaker-1.urzog-by-the-fire-in')],
        ['fl_staffmaker', dlg('BANTER.fl_speaker-fl_staffmaker-1.i-spent-forty-years-writing')],
        ['fl_speaker', dlg('BANTER.fl_speaker-fl_staffmaker-1.perhaps-you-could-unlearn-we')]
      ]
    },
    {
      a: 'fl_speaker',
      b: 'fl_staffmaker',
      lines: [
        ['fl_speaker', dlg('BANTER.fl_speaker-fl_staffmaker-2.your-hands-shake-when-you')],
        ['fl_staffmaker', dlg('BANTER.fl_speaker-fl_staffmaker-2.not-with-fear-with-wanting')],
        ['fl_speaker', dlg('BANTER.fl_speaker-fl_staffmaker-2.then-let-us-find-some')],
        ['fl_staffmaker', dlg('BANTER.fl_speaker-fl_staffmaker-2.now-that-speaker-is-the')]
      ]
    },
    {
      a: 'fl_speaker',
      b: 'fl_staffmaker',
      lines: [
        ['fl_staffmaker', dlg('BANTER.fl_speaker-fl_staffmaker-3.your-ancestors-do-they-answer')],
        ['fl_speaker', dlg('BANTER.fl_speaker-fl_staffmaker-3.when-they-like-you-they')],
        ['fl_staffmaker', dlg('BANTER.fl_speaker-fl_staffmaker-3.fair-im-not-sure-i')]
      ]
    },
    // the staff-maker and the hedge-witch
    {
      a: 'fl_hedgewitch',
      b: 'fl_staffmaker',
      lines: [
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-fl_staffmaker-1.you-made-the-staffs-that')],
        ['fl_staffmaker', dlg('BANTER.fl_hedgewitch-fl_staffmaker-1.i-did')],
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-fl_staffmaker-1.and-now-you-break-them')],
        ['fl_staffmaker', dlg('BANTER.fl_hedgewitch-fl_staffmaker-1.every-one-i-can-find')],
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-fl_staffmaker-1.then-youve-a-long-road')]
      ]
    },
    {
      a: 'fl_hedgewitch',
      b: 'fl_staffmaker',
      lines: [
        ['fl_staffmaker', dlg('BANTER.fl_hedgewitch-fl_staffmaker-2.nettle-is-she-safe')],
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-fl_staffmaker-2.safer-than-anywhere-in-stillmark')],
        ['fl_staffmaker', dlg('BANTER.fl_hedgewitch-fl_staffmaker-2.nothing-ever-is')]
      ]
    },
    {
      a: 'fl_hedgewitch',
      b: 'fl_staffmaker',
      when: { after: 'fight' },
      lines: [
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-fl_staffmaker-3.drink-this')],
        ['fl_staffmaker', dlg('BANTER.fl_hedgewitch-fl_staffmaker-3.what-is-it')],
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-fl_staffmaker-3.ale-love-im-not-always')]
      ]
    },
    // Malachar and Frederick: two Dominion men, neither believing the other
    {
      a: 'frederick',
      b: 'mal',
      lines: [
        ['mal', dlg('BANTER.frederick-mal-1.sallow-sent-you-to-watch')],
        ['frederick', dlg('BANTER.frederick-mal-1.sallow-sent-me-to-watch')],
        ['mal', dlg('BANTER.frederick-mal-1.charming')]
      ]
    },
    {
      a: 'frederick',
      b: 'mal',
      lines: [
        ['frederick', dlg('BANTER.frederick-mal-2.you-believe-it-dont-you')],
        ['mal', dlg('BANTER.frederick-mal-2.i-believe-in-results-the')],
        ['frederick', dlg('BANTER.frederick-mal-2.so-did-the-wound')],
        ['mal', dlg('BANTER.frederick-mal-2.careful-frederick')]
      ]
    },
    {
      a: 'frederick',
      b: 'mal',
      when: { after: 'fight' },
      lines: [
        ['frederick', dlg('BANTER.frederick-mal-3.your-heart-isnt-in-it')],
        ['mal', dlg('BANTER.frederick-mal-3.my-heart-was-never-in')],
        ['frederick', dlg('BANTER.frederick-mal-3.and-when-the-orders-change')],
        ['mal', dlg('BANTER.frederick-mal-3.then-ill-see-which-way')]
      ]
    },
    // the staff-maker and Corra
    {
      a: 'fl_corra',
      b: 'fl_staffmaker',
      lines: [
        ['fl_corra', dlg('BANTER.fl_corra-fl_staffmaker-1.our-staffs-are-carved-from')],
        ['fl_staffmaker', dlg('BANTER.fl_corra-fl_staffmaker-1.that-was-the-point-of')],
        ['fl_corra', dlg('BANTER.fl_corra-fl_staffmaker-1.do-not-apologise-to-me')]
      ]
    },
    {
      a: 'fl_corra',
      b: 'fl_staffmaker',
      when: { after: 'fight' },
      lines: [
        ['fl_staffmaker', dlg('BANTER.fl_corra-fl_staffmaker-2.your-traps')],
        ['fl_corra', dlg('BANTER.fl_corra-fl_staffmaker-2.yes')],
        ['fl_staffmaker', dlg('BANTER.fl_corra-fl_staffmaker-2.beautiful-work')],
        ['fl_corra', dlg('BANTER.fl_corra-fl_staffmaker-2.thank-you-no-one-up')]
      ]
    },
    // Malachar and the staff-maker
    {
      a: 'fl_staffmaker',
      b: 'mal',
      lines: [
        ['mal', dlg('BANTER.fl_staffmaker-mal.you-made-our-silence-staffs')],
        ['fl_staffmaker', dlg('BANTER.fl_staffmaker-mal.i-made-every-one-with')],
        ['mal', dlg('BANTER.fl_staffmaker-mal.ill-be-checking-mine')],
        ['fl_staffmaker', dlg('BANTER.fl_staffmaker-mal.you-dont-carry-one')],
        ['mal', dlg('BANTER.fl_staffmaker-mal.then-ill-be-checking-everyones')]
      ]
    },
    // Frederick and Corra
    {
      a: 'fl_corra',
      b: 'frederick',
      lines: [
        ['frederick', dlg('BANTER.fl_corra-frederick.the-mountain-hums-theres-power')],
        ['fl_corra', dlg('BANTER.fl_corra-frederick.there-is-and-it-is')],
        ['frederick', dlg('BANTER.fl_corra-frederick.everything-is-someones-until')],
        ['fl_corra', dlg('BANTER.fl_corra-frederick.then-come-down-and-try')]
      ]
    },
    // ── Albra's named fighters: two people counting different things, an honest hireling, and a badger ──
    {
      a: 'iestyn',
      b: 'kazt',
      lines: [
        ['kazt', dlg('BANTER.iestyn-kazt-1.four-five-and-the-wizard')],
        ['iestyn', dlg('BANTER.iestyn-kazt-1.seventeen')],
        ['kazt', dlg('BANTER.iestyn-kazt-1.seventeen-what')],
        ['iestyn', dlg('BANTER.iestyn-kazt-1.disturbances-what-are-you-counting')],
        ['kazt', dlg('BANTER.iestyn-kazt-1.us')],
        ['iestyn', dlg('BANTER.iestyn-kazt-1.that-is-a-much-smaller')]
      ]
    },
    {
      a: 'iestyn',
      b: 'kazt',
      when: { after: 'fight' },
      lines: [
        ['iestyn', dlg('BANTER.iestyn-kazt-2.eighteen')],
        ['kazt', dlg('BANTER.iestyn-kazt-2.that-was-the-same-fight')],
        ['iestyn', dlg('BANTER.iestyn-kazt-2.then-it-is-two')],
        ['kazt', dlg('BANTER.iestyn-kazt-2.its-one-fight-with-a')],
        ['iestyn', dlg('BANTER.iestyn-kazt-2.i-will-put-seventeen-and')]
      ]
    },
    {
      a: 'iestyn',
      b: 'kazt',
      when: { night: true },
      lines: [
        ['kazt', dlg('BANTER.iestyn-kazt-3.youre-still-up')],
        ['iestyn', dlg('BANTER.iestyn-kazt-3.it-is-my-watch')],
        ['kazt', dlg('BANTER.iestyn-kazt-3.its-my-watch')],
        ['iestyn', dlg('BANTER.iestyn-kazt-3.you-have-taken-every-watch')],
        ['kazt', dlg('BANTER.iestyn-kazt-3.somebodys-got-to-fine-you')],
        ['iestyn', dlg('BANTER.iestyn-kazt-3.one-two-three-four')],
        ['iestyn', dlg('BANTER.iestyn-kazt-3.he-is-asleep')]
      ]
    },
    {
      a: 'kazt',
      b: 'ponn',
      lines: [
        ['kazt', dlg('BANTER.kazt-ponn-1.what-dyou-do-if-two')],
        ['ponn', dlg('BANTER.kazt-ponn-1.i-stand-in-front-of')],
        ['kazt', dlg('BANTER.kazt-ponn-1.and-the-other')],
        ['ponn', dlg('BANTER.kazt-ponn-1.i-was-only-paid-for')],
        ['kazt', dlg('BANTER.kazt-ponn-1.right-ill-take-the-other')]
      ]
    },
    {
      a: 'kazt',
      b: 'ponn',
      when: { place: ['tavern'] },
      lines: [
        ['ponn', dlg('BANTER.kazt-ponn-2.i-have-ordered-you-the')],
        ['kazt', dlg('BANTER.kazt-ponn-2.i-dont-eat-eel')],
        ['ponn', dlg('BANTER.kazt-ponn-2.have-you-tried-it')],
        ['kazt', dlg('BANTER.kazt-ponn-2.ive-seen-it')],
        ['ponn', dlg('BANTER.kazt-ponn-2.i-had-never-tried-a')],
        ['kazt', dlg('BANTER.kazt-ponn-2.its-not-bad')]
      ]
    },
    {
      a: 'iestyn',
      b: 'ponn',
      lines: [
        ['ponn', dlg('BANTER.iestyn-ponn-1.what-do-you-write-in')],
        ['iestyn', dlg('BANTER.iestyn-ponn-1.what-goes-wrong')],
        ['ponn', dlg('BANTER.iestyn-ponn-1.what-do-you-write-when')],
        ['iestyn', dlg('BANTER.iestyn-ponn-1.line')],
        ['ponn', dlg('BANTER.iestyn-ponn-1.i-will-wait')]
      ]
    },
    {
      a: 'iestyn',
      b: 'ponn',
      lines: [
        ['iestyn', dlg('BANTER.iestyn-ponn-2.the-forest-orcs-who-come')],
        ['ponn', dlg('BANTER.iestyn-ponn-2.no-my-mother-would-kill')],
        ['iestyn', dlg('BANTER.iestyn-ponn-2.two')],
        ['ponn', dlg('BANTER.iestyn-ponn-2.one-has-a-pig-under')],
        ['iestyn', dlg('BANTER.iestyn-ponn-2.i-should-like-to-meet')],
        ['ponn', dlg('BANTER.iestyn-ponn-2.she-will-try-to-feed')]
      ]
    },
    {
      a: 'ponn',
      b: 'thessaly',
      lines: [
        ['thessaly', dlg('BANTER.ponn-thessaly-1.how-much-does-the-wizard')],
        ['ponn', dlg('BANTER.ponn-thessaly-1.thank-you-wizard-she-says')],
        ['you', dlg('BANTER.ponn-thessaly-1.ponn')],
        ['ponn', dlg('BANTER.ponn-thessaly-1.i-must-always-say-it')],
        ['thessaly', dlg('BANTER.ponn-thessaly-1.good-heavens-an-honest-one')]
      ]
    },
    {
      a: 'ponn',
      b: 'thessaly',
      lines: [
        ['ponn', dlg('BANTER.ponn-thessaly-2.your-guards-say-you-have')],
        ['thessaly', dlg('BANTER.ponn-thessaly-2.brask-and-oddny-are-devoted')],
        ['ponn', dlg('BANTER.ponn-thessaly-2.they-asked-me-how-i')],
        ['thessaly', dlg('BANTER.ponn-thessaly-2.do-what')],
        ['ponn', dlg('BANTER.ponn-thessaly-2.stand-somewhere-else')]
      ]
    },
    {
      a: 'durin',
      b: 'kazt',
      lines: [
        ['durin', dlg('BANTER.durin-kazt-1.zgiath-i-knew-a-zgiath')],
        ['kazt', dlg('BANTER.durin-kazt-1.thatd-be-my-father-he')],
        ['durin', dlg('BANTER.durin-kazt-1.it-never-did')],
        ['kazt', dlg('BANTER.durin-kazt-1.it-never-whose-wagon-was')],
        ['durin', dlg('BANTER.durin-kazt-1.ill-strike-it-out-lad')]
      ]
    },
    {
      a: 'iestyn',
      b: 'sylvara',
      lines: [
        ['sylvara', dlg('BANTER.iestyn-sylvara-1.you-used-to-follow-me')],
        ['iestyn', dlg('BANTER.iestyn-sylvara-1.it-was-a-bow')],
        ['sylvara', dlg('BANTER.iestyn-sylvara-1.it-had-leaves-on-it')],
        ['iestyn', dlg('BANTER.iestyn-sylvara-1.i-was-in-cover')]
      ]
    },
    {
      a: 'kazt',
      b: 'partner',
      lines: [
        ['partner', dlg('BANTER.kazt-partner-1.do-you-ever-you-know')],
        ['kazt', dlg('BANTER.kazt-partner-1.i-relaxed-once-lost-a')],
        ['partner', dlg('BANTER.kazt-partner-1.i-thought-youd-never-lost')],
        ['kazt', dlg('BANTER.kazt-partner-1.a-wagon-ive-never-lost')]
      ]
    },
    {
      a: 'ponn',
      b: 'red_tusk',
      lines: [
        ['red_tusk', dlg('BANTER.ponn-red_tusk-1.urth-you-fight-for-money')],
        ['ponn', dlg('BANTER.ponn-red_tusk-1.you-fight-for-nothing')],
        ['red_tusk', dlg('BANTER.ponn-red_tusk-1.for-glory')],
        ['ponn', dlg('BANTER.ponn-red_tusk-1.how-much-is-that-in')],
        ['red_tusk', dlg('BANTER.ponn-red_tusk-1.i-will-ask-yuxxpukk')]
      ]
    },
    {
      a: 'kazt',
      b: 'my_badger',
      lines: [
        ['kazt', dlg('BANTER.kazt-my_badger-1.sit-no-sit-not-on')],
        ['my_badger', dlg('BANTER.kazt-my_badger-1.sits-on-his-other-foot')],
        ['kazt', dlg('BANTER.kazt-my_badger-1.six-were-six-all-right')]
      ]
    },
    {
      a: 'iestyn',
      b: 'my_badger',
      lines: [
        ['my_badger', dlg('BANTER.iestyn-my_badger-1.drops-something-at-iestyns-feet')],
        ['iestyn', dlg('BANTER.iestyn-my_badger-1.it-has-brought-me-a')],
        ['my_badger', dlg('BANTER.iestyn-my_badger-1.looks-at-the-hedge')],
        ['iestyn', dlg('BANTER.iestyn-my_badger-1.nineteen')]
      ]
    },
    // ── the Red Tusk (the Xangar pit's champion, js/explore_pit.js) and everyone else ──
    // Sylvara: he wants a fight, she wants him to be quiet in her wood
    {
      a: 'red_tusk',
      b: 'sylvara',
      lines: [
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-1.elf-how-old-are-you')],
        ['sylvara', dlg('BANTER.red_tusk-sylvara-1.older-than-your-grandmothers-grandmother')],
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-1.ha-then-you-have-seen')],
        ['sylvara', dlg('BANTER.red_tusk-sylvara-1.i-have-seen-many-fights')],
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-1.you-were-watching-the-wrong')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'sylvara',
      when: { after: 'fight' },
      lines: [
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-2.your-vines-held-that-one')],
        ['sylvara', dlg('BANTER.red_tusk-sylvara-2.it-was-not-a-trick')],
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-2.i-would-have-taken-his')],
        ['sylvara', dlg('BANTER.red_tusk-sylvara-2.then-perhaps-i-misjudged-you')],
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-2.everybody-does-it-is-my')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'sylvara',
      when: { night: true },
      lines: [
        ['sylvara', dlg('BANTER.red_tusk-sylvara-3.you-are-humming')],
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-3.a-xangar-song-for-the')],
        ['sylvara', dlg('BANTER.red_tusk-sylvara-3.i-did-not-think-the')],
        ['red_tusk', dlg('BANTER.red_tusk-sylvara-3.we-mourn-loudest-of-all')]
      ]
    },
    // Durin: two brawlers who'd rather arm-wrestle than talk
    {
      a: 'red_tusk',
      b: 'durin',
      lines: [
        ['red_tusk', dlg('BANTER.durin-red_tusk-1.dwarf-that-pauldron-i-wear')],
        ['durin', dlg('BANTER.durin-red_tusk-1.id-noticed-clan-coldforge-work')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-1.he-said-the-same-while')],
        ['durin', dlg('BANTER.durin-red_tusk-1.did-he-live')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-1.of-course-he-lived-he')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'durin',
      when: { place: ['tavern', 'road'] },
      lines: [
        ['red_tusk', dlg('BANTER.durin-red_tusk-2.arm-wrestle-now-the-loser')],
        ['durin', dlg('BANTER.durin-red_tusk-2.your-arms-the-length-of')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-2.then-use-your-leg')],
        ['durin', dlg('BANTER.durin-red_tusk-2.fine-and-when-i-win')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-2.agreed-little-one')],
        ['durin', dlg('BANTER.durin-red_tusk-2.thats-it-table-now')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'durin',
      when: { after: 'fight' },
      lines: [
        ['durin', dlg('BANTER.durin-red_tusk-3.you-charged-straight-past-me')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-3.you-were-slow')],
        ['durin', dlg('BANTER.durin-red_tusk-3.i-was-holding-the-line')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-3.a-line-is-something-you')],
        ['durin', dlg('BANTER.durin-red_tusk-3.was-that-a-compliment')],
        ['red_tusk', dlg('BANTER.durin-red_tusk-3.do-not-let-it-go')]
      ]
    },
    // Wil / Nell: wants to learn to brawl; he wants to learn a spell
    {
      a: 'red_tusk',
      b: 'partner',
      lines: [
        ['partner', dlg('BANTER.partner-red_tusk-1.teach-me-to-throw-a')],
        ['red_tusk', dlg('BANTER.partner-red_tusk-1.ha-first-stop-punching-with')],
        ['partner', dlg('BANTER.partner-red_tusk-1.is-that-what-ive-been')],
        ['red_tusk', dlg('BANTER.partner-red_tusk-1.every-time-i-have-been')],
        ['partner', dlg('BANTER.partner-red_tusk-1.you-threw-a-man-into')],
        ['red_tusk', dlg('BANTER.partner-red_tusk-1.politely')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'partner',
      when: { after: 'fight' },
      lines: [
        ['red_tusk', dlg('BANTER.partner-red_tusk-2.that-fist-of-yours-with')],
        ['partner', dlg('BANTER.partner-red_tusk-2.spellfist-you-cant-do-it')],
        ['red_tusk', dlg('BANTER.partner-red_tusk-2.i-could-try-hold-still')],
        ['partner', dlg('BANTER.partner-red_tusk-2.no-no-no-no-put')]
      ]
    },
    // Thessaly: a merchant's daughter and a man with no use for money
    {
      a: 'red_tusk',
      b: 'thessaly',
      lines: [
        ['thessaly', dlg('BANTER.red_tusk-thessaly-1.what-does-a-pit-champion')],
        ['red_tusk', dlg('BANTER.red_tusk-thessaly-1.respect-drinks-a-plate-off')],
        ['thessaly', dlg('BANTER.red_tusk-thessaly-1.no-coin-at-all')],
        ['red_tusk', dlg('BANTER.red_tusk-thessaly-1.yuxxpukk-keeps-the-coin-i')],
        ['thessaly', dlg('BANTER.red_tusk-thessaly-1.how-quaint-brask-write-that')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'thessaly',
      when: { place: ['gilden'] },
      lines: [
        ['red_tusk', dlg('BANTER.red_tusk-thessaly-2.your-city-has-no-pit')],
        ['thessaly', dlg('BANTER.red_tusk-thessaly-2.it-has-the-exchange')],
        ['red_tusk', dlg('BANTER.red_tusk-thessaly-2.is-that-where-you-fight')],
        ['thessaly', dlg('BANTER.red_tusk-thessaly-2.every-day-at-noon-darling')],
        ['red_tusk', dlg('BANTER.red_tusk-thessaly-2.that-is-the-saddest-thing')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'brask',
      lines: [
        ['red_tusk', dlg('BANTER.brask-red_tusk.you-guard-your-lady-pays')],
        ['brask', dlg('BANTER.brask-red_tusk.in-theory')],
        ['red_tusk', dlg('BANTER.brask-red_tusk.come-to-the-wallow-fight')],
        ['brask', dlg('BANTER.brask-red_tusk.can-i-eat-roars')],
        ['red_tusk', dlg('BANTER.brask-red_tusk.no-but-you-will-not')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'oddny',
      when: { after: 'fight' },
      lines: [
        ['red_tusk', dlg('BANTER.oddny-red_tusk.you-fought-well-shield-woman')],
        ['oddny', dlg('BANTER.oddny-red_tusk.three-she-only-counts-the')],
        ['red_tusk', dlg('BANTER.oddny-red_tusk.i-saw-all-three-in')],
        ['oddny', dlg('BANTER.oddny-red_tusk.in-gilden-i-get-docked')]
      ]
    },
    // the Mainland: the Urth pushed the Xangar out to the Mire, and nobody has forgotten
    {
      a: 'red_tusk',
      b: 'fl_speaker',
      lines: [
        ['fl_speaker', dlg('BANTER.fl_speaker-red_tusk-1.xangar-my-grandmother-said-your')],
        ['red_tusk', dlg('BANTER.fl_speaker-red_tusk-1.your-grandmother-said-true-we')],
        ['fl_speaker', dlg('BANTER.fl_speaker-red_tusk-1.the-ancestors-say-there-was')],
        ['red_tusk', dlg('BANTER.fl_speaker-red_tusk-1.there-always-is-that-is')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_speaker',
      when: { night: true },
      lines: [
        ['red_tusk', dlg('BANTER.fl_speaker-red_tusk-2.do-the-urth-still-sing')],
        ['fl_speaker', dlg('BANTER.fl_speaker-red_tusk-2.some-the-spirit-speaker-keeps')],
        ['red_tusk', dlg('BANTER.fl_speaker-red_tusk-2.sing-one')],
        ['fl_speaker', dlg('BANTER.fl_speaker-red_tusk-2.only-if-you-sing-the')],
        ['red_tusk', dlg('BANTER.fl_speaker-red_tusk-2.hrm-quietly-then-i-have')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_warden',
      lines: [
        ['red_tusk', dlg('BANTER.fl_warden-red_tusk.hold-warden-your-steel-is')],
        ['fl_warden', dlg('BANTER.fl_warden-red_tusk.it-is-cared-for-yours')],
        ['red_tusk', dlg('BANTER.fl_warden-red_tusk.each-piece-is-a-story')],
        ['fl_warden', dlg('BANTER.fl_warden-red_tusk.each-piece-is-somebody-elses')],
        ['red_tusk', dlg('BANTER.fl_warden-red_tusk.exactly-stories')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'mal',
      lines: [
        ['mal', dlg('BANTER.mal-red_tusk.an-orc-the-dominion-pays')],
        ['red_tusk', dlg('BANTER.mal-red_tusk.say-that-again-battle-mage')],
        ['mal', dlg('BANTER.mal-red_tusk.i-dont-fight-fair')],
        ['red_tusk', dlg('BANTER.mal-red_tusk.then-you-have-never-really')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'frederick',
      lines: [
        ['frederick', dlg('BANTER.frederick-red_tusk.raw-strength-no-craft-no')],
        ['red_tusk', dlg('BANTER.frederick-red_tusk.you-want-power-black-wizard')],
        ['frederick', dlg('BANTER.frederick-red_tusk.take-more')],
        ['red_tusk', dlg('BANTER.frederick-red_tusk.and-then')],
        ['frederick', dlg('BANTER.frederick-red_tusk.x')],
        ['red_tusk', dlg('BANTER.frederick-red_tusk.ha-that-is-what-i')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_corra',
      lines: [
        ['red_tusk', dlg('BANTER.fl_corra-red_tusk.deep-dwarf-is-it-true')],
        ['fl_corra', dlg('BANTER.fl_corra-red_tusk.for-safety-fun-is-a')],
        ['red_tusk', dlg('BANTER.fl_corra-red_tusk.a-trap-is-not-a')],
        ['fl_corra', dlg('BANTER.fl_corra-red_tusk.a-mountain-falling-on-you')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_staffmaker',
      lines: [
        ['red_tusk', dlg('BANTER.fl_staffmaker-red_tusk.old-man-you-make-weapons')],
        ['fl_staffmaker', dlg('BANTER.fl_staffmaker-red_tusk.i-made-them-now-i')],
        ['red_tusk', dlg('BANTER.fl_staffmaker-red_tusk.make-me-one-more-a')],
        ['fl_staffmaker', dlg('BANTER.fl_staffmaker-red_tusk.that-is-the-most-honest')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_hedgewitch',
      when: { after: 'fight' },
      lines: [
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-red_tusk.sit-down-you-great-lump')],
        ['red_tusk', dlg('BANTER.fl_hedgewitch-red_tusk.laggvirr-would-have-closed-this')],
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-red_tusk.well-laggvirr-isnt-here-love')],
        ['red_tusk', dlg('BANTER.fl_hedgewitch-red_tusk.you-are-fiercer-than-the')],
        ['fl_hedgewitch', dlg('BANTER.fl_hedgewitch-red_tusk.thank-you')]
      ]
    },
    {
      a: 'red_tusk',
      b: 'fl_sergeant',
      lines: [
        ['fl_sergeant', dlg('BANTER.fl_sergeant-red_tusk.captain-says-you-were-a')],
        ['red_tusk', dlg('BANTER.fl_sergeant-red_tusk.of-the-red-wallow-nine')],
        ['fl_sergeant', dlg('BANTER.fl_sergeant-red_tusk.i-was-a-carter-for')],
        ['red_tusk', dlg('BANTER.fl_sergeant-red_tusk.ha-we-are-both-legends')]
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
