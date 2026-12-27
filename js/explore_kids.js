// ═══════════════════════════════════════════════════════════════════════
// LITTLE EXPLORER: things to do for a profile under 8 (isKid() in js/explore.js). Two buttons in the top bar:
//   🎮 every mini game in the game, from anywhere (menu), and 🃏 their trading cards (js/cards.js)
// and everybody they talk to has cards to swap and will play Card Clash; some keep a shop (spill for booster
// packs), and some are the person whose game it is (talk). Nothing here costs anything or can be lost: the first
// win at a game each real day is a pack of cards, and after that a penny. The Front Lines isn't here (a war story,
// not a mini game). The words are in dialogue/little-explorer.md.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('little-explorer');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const FIGHTS_A_PACK = 3; // fights won on the streets for a pack of cards
  const ELEMS = ['fire', 'water', 'air', 'earth', 'lightning', 'ice', 'arcane', 'dark'];
  const up = s => s[0].toUpperCase() + s.slice(1);

  // ── prizes ──
  function book(api) {
    const q = api.quest('cards'),
      day = new Date().toDateString();
    if (!q.prize || q.prize.day !== day) q.prize = { day, got: {} };
    return q.prize.got;
  }
  function won(api, id) {
    if (book(api)[id]) {
      api.addMoney(1);
      api.toast(dlg('prize.a-penny', { coins: Money.say(1) }));
    } else {
      book(api)[id] = 1;
      Cards.give(api);
      api.toast(dlg('prize.a-pack'));
    }
    api.save();
  }
  // a fight won on the streets (fieldEnd in js/explore.js)
  function fought(api) {
    const q = api.quest('cards');
    q.fights = (q.fights || 0) + 1;
    if (q.fights % FIGHTS_A_PACK) return;
    Cards.give(api);
    api.toast(dlg('prize.dropped-a-pack'));
  }
  // what a game came to: r is {won, draw}, or null if it was left
  const result = (api, id) => r => {
    if (!r) return;
    if (r.won) won(api, id);
    else api.toast(r.draw ? dlg('prize.a-draw') : dlg('prize.good-game'));
  };

  // ── the games ──
  // each: its tile's name, whose picture (a card's id) before which painting, `day` if a win can earn a pack, and
  // play(api, {foe, place}) → a Promise if you come straight back here
  const held = (api, game) => {
    api.hold(true); // these are drawn over the map: stand still till they're done
    return Promise.resolve(game).finally(() => api.hold(false));
  };
  const spar = (api, id, foes, title, fists) =>
    api.spar({
      foes,
      fists,
      text: {
        winTitle: 'You win!',
        win: dlg('games.fight-won'),
        loseTitle: title,
        lose: dlg('games.fight-lost')
      },
      onWin: () => won(api, id)
    });
  const GAMES = {
    pot: {
      name: 'Pot the Winks',
      card: 'squop',
      bg: 'library',
      day: 1,
      play: (api, o) =>
        held(api, ExploreRoad.Junior.winks({ foeName: o.foe || 'Squop', place: o.place || 'the Inn' })).then(
          result(api, 'pot')
        )
    },
    race: {
      name: 'Race to the Inn',
      card: 'guide_kettle',
      bg: 'road',
      day: 1,
      play: (api, o) =>
        held(api, ExploreRoad.Junior.race({ foeName: o.foe || 'Moll', place: o.place || 'the Inn' })).then(
          result(api, 'race')
        )
    },
    army: {
      name: 'Lead Soldiers',
      card: 'mine_warrior',
      bg: 'anvilmoot',
      day: 1,
      play: api => held(api, LeadSoldiers.play({ kid: true, foeName: 'Duv' })).then(result(api, 'army'))
    },
    auction: {
      name: 'The Blind Auction',
      card: 'gd_ashcombe',
      bg: 'gilden',
      day: 1,
      play: api => held(api, BlindAuction.play({ kid: true })).then(result(api, 'auction'))
    },
    pairs: {
      name: 'Match the Pairs',
      card: 'weizan',
      bg: 'wren_orrery',
      day: 1,
      play: api =>
        api
          .practise({ cat: 'protect', elem: pick(ELEMS), tier: 1 })
          .then(ok => result(api, 'pairs')({ won: ok }))
    },
    spell: {
      name: 'Cast a Spell',
      card: 'aurelia',
      bg: 'wren_schools',
      day: 1,
      play: api =>
        choose(
          api,
          '✨ Which spell?',
          ELEMS.map(e => ({
            name: up(e),
            card: 'lect_' + e,
            bg: 'wren_schools',
            fn: () =>
              api.practise({ cat: 'damage', elem: e, tier: 1 }).then(ok => result(api, 'spell')({ won: ok }))
          }))
        )
    },
    box: {
      name: 'Boxing',
      card: 'fancy',
      bg: 'wren_schools',
      day: 1,
      play: api =>
        choose(
          api,
          '🥊 Who will you box?',
          ['boxer_tolley', 'boxer_meg', 'boxer_horace', 'boxer_jem'].map(k => ({
            name: Cards.cardOf(k === 'boxer_jem' ? 'fancy' : k).name,
            card: k === 'boxer_jem' ? 'fancy' : k,
            bg: 'wren_schools',
            fn: () => spar(api, 'box', [{ key: k, level: 0 }], 'Good boxing!', true)
          }))
        )
    },
    duel: {
      name: 'Wizard Duel',
      card: 'eldrin',
      bg: 'wren_quad',
      day: 1,
      play: api =>
        choose(
          api,
          '⚔️ Which wizard?',
          Cards.list
            .filter(
              c =>
                api.chars[c.id] &&
                /^sprites\//.test(api.chars[c.id].sprite || '') &&
                c.id !== api.wizKey() &&
                c.set === 'Wizards'
            )
            .map(c => ({
              name: c.name,
              card: c.id,
              bg: c.bg,
              fn: () => spar(api, 'duel', [{ key: c.id, wizard: true }], 'Good duel!')
            }))
        )
    },
    echo: {
      name: 'Fight the Echoes',
      card: 'echo_fire_weak',
      bg: 'cindergate',
      play: api => api.go('cindergate', 'gate')
    },
    badgers: {
      name: 'King Badgers',
      card: 'badger_cub',
      bg: 'anvilmoot',
      play: api => api.go('anvilmoot', 'gate')
    },
    brew: {
      name: 'Potion Bench',
      card: 'fizzwick',
      bg: 'wren_undercroft',
      day: 1,
      play: api =>
        choose(
          api,
          '🧪 Which sparkles?',
          ELEMS.map(e => ({
            name: up(api.spillNames()[e][0]),
            card: 'lect_' + e,
            bg: 'wren_undercroft',
            fn: () =>
              held(
                api,
                ExploreLab.brew(api, {
                  elem: e,
                  spillName: api.spillNames()[e][0],
                  name: 'Fizzwick',
                  face: 'portraits/small/fizzwick.jpg',
                  again: () => false
                })
              ).then(r => r && !r.abandoned && result(api, 'brew')({ won: !!r.grade }))
          }))
        )
    },
    quiz: {
      name: 'Glyph Quiz',
      card: 'keeper',
      bg: 'library',
      day: 1,
      play: api =>
        api.primer(pick(ELEMS)).then(r => r && r.score != null && result(api, 'quiz')({ won: r.passed }))
    },
    bones: {
      name: 'Bones',
      card: 'guide_ned',
      bg: 'hollowmere',
      day: 1,
      play: (api, o) =>
        held(
          api,
          ExploreRoad.Bones.play({ foeName: o.foe || 'Ned', place: o.place || 'the Inn', stake: 0, hold: 12 })
        ).then(result(api, 'bones'))
    },
    winks: {
      name: 'Winks at the Pub',
      card: 'landlady',
      bg: 'hollowmere',
      day: 1,
      play: (api, o) =>
        held(
          api,
          ExplorePub.play(api, { rules: 'beginner', stake: 0, foeName: o.foe || 'Squop', place: o.place })
        ).then(result(api, 'winks'))
    },
    table: {
      name: 'The Winks Table',
      card: 'guide_hob',
      bg: 'wren_orrery',
      play: api => api.openOver('wk-screen', () => WinksTable.open())
    },
    sail: {
      name: 'Run the Narrows',
      card: 'gd_crake',
      bg: 'gilden',
      play: api => api.sail({ runs: 0, onEnd: r => (r.how === 'won' ? (won(api, 'sail'), null) : null) }),
      day: 1
    },
    forest: { name: 'The Moriquende', card: 'sylvara', bg: 'forest', play: api => api.openForest() },
    mine: { name: 'Stoneheart Delve', card: 'durin', bg: 'mine', play: api => api.openMine({ here: true }) },
    arena: { name: 'The Arena', card: 'xg_champion', bg: 'arena', play: api => api.arena('pit') },
    star: {
      name: 'Star Knights',
      card: 'mary',
      bg: 'gloam',
      play: api => api.openOver('cc-screen', () => Catacomb.open())
    }
  };

  // ── a screen of picture tiles ──
  let box = null;
  function shut(api) {
    if (box) box.remove();
    box = null;
    api.hold(false);
  }
  async function choose(api, title, items) {
    if (box) return;
    api.hold(true);
    try {
      await Cards.load(); // the tiles' pictures are the cards' own
    } catch (e) {
      api.hold(false);
      return;
    }
    box = document.createElement('div');
    box.className = 'cd-screen';
    box.innerHTML =
      `<div class="cd-top"><span class="cd-title">${title}</span><button class="ex-btn cd-x" data-x type="button" aria-label="Close">✕</button></div>` +
      `<div class="cd-body"><div class="kg-grid">${items
        .map(
          (g, i) =>
            `<button class="kg-tile" type="button" data-i="${i}">${Cards.art(g.card, g.bg)}<span>${g.name}</span>${g.gift ? '<em>🎁</em>' : ''}</button>`
        )
        .join('')}</div></div>`;
    document.getElementById('explore-screen').appendChild(box);
    return new Promise(res => {
      box.onclick = e => {
        if (e.target.closest('[data-x]')) {
          shut(api);
          return res();
        }
        const t = e.target.closest('[data-i]');
        if (!t) return;
        shut(api);
        res(items[+t.dataset.i].fn());
      };
    });
  }
  const run = (api, id, o) => GAMES[id].play(api, o || {});
  // 🎮 every game; one that's played over the map brings you back here after
  const HERE = ['pot', 'race', 'bones', 'winks', 'pairs', 'quiz'];
  async function menu(api) {
    const got = book(api);
    await choose(
      api,
      '🎮 Games',
      Object.keys(GAMES).map(id => ({
        name: GAMES[id].name,
        card: GAMES[id].card,
        bg: GAMES[id].bg,
        gift: GAMES[id].day && !got[id],
        fn: async () => {
          await run(api, id);
          if (HERE.includes(id) && api.calm()) menu(api);
        }
      }))
    );
  }

  // ── talking to people ──
  const SHOPS = [
    'dealer',
    'agathe',
    'wrexley',
    'landlady',
    'hm_factor',
    'hm_carter',
    'hm_pies',
    'hm_smith',
    'hm_tin'
  ].concat(
    [
      'hm_furs',
      'hm_fish',
      'gd_apothecary',
      'gd_fishwife',
      'gd_sky',
      'am_varg_ore',
      'am_varg_coal',
      'elf_guild'
    ],
    ['way_keeper', 'marda', 'wenna', 'lamplighter']
  );
  const THEIRS = {
    squop: ['pot', 'winks', 'table'],
    landlady: ['race', 'bones'],
    way_winks: ['pot', 'winks'],
    way_dice: ['race', 'bones'],
    fancy: ['box'],
    am_h_brazz: ['army'],
    am_h_duv: ['army'],
    weizan: ['duel', 'pairs'],
    fizzwick: ['brew', 'spell'],
    keeper: ['quiz'],
    chaplain: ['star'],
    gd_crake: ['sail'],
    gd_harbour: ['arena'],
    warden: ['forest'],
    elf_elder: ['forest'],
    hm_smith: ['mine'],
    am_thane: ['mine']
  };
  const BADGERS = /^(bdg_|am_(badgermaster|groom|rider)$)/;
  // whose card they carry, where their part in the story has another name
  const CARD_OF = { warden: 'sylvara', gd_apothecary: null };
  function setOf(api) {
    const id = String(api.mapId())
      .replace(/^room:/, '')
      .split('#')[0];
    return (
      {
        wrenford: 'Wrenford',
        hollowmere: 'Hollowmere',
        corvanthe_road: 'Hollowmere',
        gilden: 'Gilden',
        elfhome: 'Elfhome'
      }[id] ||
      (id === 'anvilmoot' ? 'Anvilmoot and the Delve' : /^inn_/.test(id) ? 'The wide world' : 'Echoes')
    );
  }
  async function talk(n, title, api) {
    if (/^bdg_/.test(n.role)) return ExploreBadgers.talk(n, api);
    await Cards.load().catch(() => {}); // their card is their name
    const who = Cards.cardOf(CARD_OF[n.role] || n.role),
      name = who ? who.name : title.split(/[,(]/)[0].trim(),
      set = setOf(api),
      id = String(api.mapId()).split('#')[0],
      own = CARD_OF[n.role] || (Cards.cardOf(n.role) ? n.role : id + ':' + n.role),
      o = { role: own, name, set },
      ch = [];
    if (BADGERS.test(n.role)) ch.push({ label: dlg('talk.badgers'), fn: () => ExploreBadgers.talk(n, api) });
    for (const g of THEIRS[n.role] || [])
      ch.push({
        label: dlg('talk.play', { game: GAMES[g].name }),
        fn: () => run(api, g, { foe: name, place: 'the Inn' })
      });
    if (window.TownHouses) ch.push(...TownHouses.kidChoices(n, api));
    if (SHOPS.includes(n.role)) ch.push({ label: dlg('talk.shop'), fn: () => Cards.open(api, 'shop', o) });
    const box = Cards.boxFor(n.role); // only some collect; friends share a box
    o.box = box;
    if (box)
      ch.push(
        { label: dlg('talk.swap'), fn: () => Cards.open(api, 'trade', o) },
        { label: dlg('talk.clash'), fn: () => Cards.open(api, 'play', o) }
      );
    ch.push({ label: dlg('talk.bye') });
    api.dialog(title, box ? pick(dlg.list('talk.collector')) : pick(dlg.list('talk.hello')), ch);
  }

  window.ExploreKids = { menu, talk, fought, run, GAMES };
})();
