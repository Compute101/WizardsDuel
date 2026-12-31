// Hired help (docs/companions-design.md, "Hired help"): sellswords drinking at the inns, whom you pay by the
// week to fight beside you. The user's: Albra has only four companions and an injury can keep one away for weeks,
// so there must be someone else to call on. js/explore.js puts them in an inn's taproom as you come in (place),
// draws them, and passes on the talk (talk: one still for hire; allyTalk: one of yours) and the wages (tick).
// They're hirelings: ordinary party entries with `hire`, played by the AI, who die for good if they fall.
// Who's drinking where comes from the place and the date, so it's the same however often you walk in; the faces
// change every HIRE.every days. Kept in quests.hire: `gone`, the ones you've already hired.
(function () {
  const dlg = Dialogue.book('hire'); // the words: dialogue/hire.md
  const HIRE = {
    every: 4, // game days before a new lot is drinking there
    week: 7, // days a week's wages buys
    grace: 1, // days one waits for wages that are due
    levelPay: [1, 1.4, 2] // what a Recruit, a Veteran and an Elite ask, times the wage
  };
  // a fighter's kind (fighters.json): the wage in shillings a week, and whose names they have
  const KINDS = {
    archer: { pay: 8, what: dlg('kind.archer') },
    soldier: { pay: 10, what: dlg('kind.soldier') },
    halberdier: { pay: 12, what: dlg('kind.halberdier') },
    varg: { pay: 10, what: dlg('kind.varg'), names: 'varg' },
    elf_talon: { pay: 12, what: dlg('kind.elf_talon'), names: 'elf' },
    mine_warrior: { pay: 16, what: dlg('kind.mine_warrior'), names: 'dwarf' },
    knight: { pay: 25, what: dlg('kind.knight') }
  };
  // who drinks where: an inn's room, by its map (and its room type), how many, and the kinds
  const INNS = {
    wrenford: { type: 'wrenInn', n: 3, kinds: ['soldier', 'archer', 'halberdier'] },
    hollowmere: { type: 'inn', n: 3, kinds: ['soldier', 'archer', 'halberdier', 'varg', 'mine_warrior'] },
    gilden: { type: 'tavern', n: 3, kinds: ['soldier', 'halberdier', 'knight', 'varg'] },
    cindergate: { type: 'safehouse', n: 2, kinds: ['soldier', 'archer', 'halberdier'] },
    inn_eynham: { type: 'wayInn', n: 2, kinds: ['soldier', 'archer', 'halberdier'] },
    inn_lantern: { type: 'wayInn', n: 2, kinds: ['archer', 'elf_talon', 'soldier'] },
    inn_copperhythe: { type: 'wayInn', n: 2, kinds: ['mine_warrior', 'halberdier', 'varg'] },
    inn_chepstead: { type: 'wayInn', n: 2, kinds: ['soldier', 'halberdier', 'knight'] }
  };
  // none of these is a name the hero creator offers, or anyone's in the story
  const NAMES = {
    first: [
      'Wulf',
      'Tam',
      'Hewet',
      'Odger',
      'Lew',
      'Rafe',
      'Stroud',
      'Bevis',
      'Garth',
      'Ralf',
      'Alric',
      'Jankin',
      'Giles',
      'Warin',
      'Gervase',
      'Hugo'
    ],
    last: [
      'Thole',
      'Quarrell',
      'Blackthumb',
      'Lackland',
      'Redfern',
      'Oxley',
      'Stagg',
      'Loveday',
      'Mudge',
      'Hawtrey',
      'Greaves',
      'Bristow',
      'Kemble',
      'Roper'
    ],
    varg: ['Snorri', 'Hakon', 'Ulfar', 'Skarde', 'Ketil', 'Asmund'],
    elf: ['Faelan', 'Taliesin', 'Ivorel', 'Celeth']
  };
  // how they talk
  const VOICES = {
    gruff: {
      pitch: dlg.list('gruff.pitch'),
      any: dlg.list('gruff.any'),
      due: dlg('gruff.due'),
      off: dlg('gruff.off')
    },
    cheery: {
      pitch: dlg.list('cheery.pitch'),
      any: dlg.list('cheery.any'),
      due: dlg('cheery.due'),
      off: dlg('cheery.off')
    },
    sharp: {
      pitch: dlg.list('sharp.pitch'),
      any: dlg.list('sharp.any'),
      due: dlg('sharp.due'),
      off: dlg('sharp.off')
    },
    green: {
      pitch: dlg.list('green.pitch'),
      any: dlg.list('green.any'),
      due: dlg('green.due'),
      off: dlg('green.off')
    }
  };
  function rng(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
  const lot = api => Math.floor(api.gameMin() / 1440 / HIRE.every);
  // the inn this map is the taproom of, or null
  function innOf(map) {
    if (!map || !map.interior) return null;
    const id = String(map.id)
        .replace(/^room:/, '')
        .split(/[#/]/)[0],
      I = INNS[id];
    return I && I.type === map.type ? id : null;
  }
  function makeOne(inn, n, i, top) {
    const id = inn + ':' + n + ':' + i,
      r = rng(id),
      kinds = INNS[inn].kinds, // each a different sort from the last
      key = kinds[(Math.floor(rng(inn + n)() * kinds.length) + i) % kinds.length],
      K = KINDS[key],
      name = nameOf(key, r);
    // half of them are recruits; the rest are as good as anyone in your party has got, at most an Elite
    const level = r() < 0.5 ? 0 : Math.min(2, Math.max(1, Math.ceil(r() * top)));
    const voice = level ? pick(['gruff', 'cheery', 'sharp'], r) : pick(['green', 'gruff', 'cheery'], r);
    return { id, key, name, level, voice, pay: Money.s(Math.round(K.pay * HIRE.levelPay[level])) };
  }
  function nameOf(key, r) {
    const k = KINDS[key].names;
    if (k === 'dwarf') return Names.dwarf('m', r).name;
    return k ? pick(NAMES[k], r) : pick(NAMES.first, r) + ' ' + pick(NAMES.last, r);
  }
  // ── at the inn ──
  // who's there for hire, less the ones you've had: none till you've graduated (an undergraduate's fights are
  // tuned for one, and the Proctors would have something to say)
  function forHire(api) {
    const inn = innOf(api.map());
    if (!inn || !api.ready()) return [];
    const st = api.state(),
      n = lot(api),
      names = api.allies().map(a => a.name.split(' ')[0]), // no two called the same
      out = [];
    st.gone = (st.gone || []).filter(id => +id.split(':')[1] >= n - 1);
    for (let i = 0; i < INNS[inn].n; i++) {
      const h = makeOne(inn, n, i, api.topLevel());
      for (let k = 0; k < 5 && names.includes(h.name.split(' ')[0]); k++)
        h.name = nameOf(h.key, rng(h.id + k));
      names.push(h.name.split(' ')[0]);
      if (st.gone.includes(h.id)) continue;
      out.push(h);
    }
    return out;
  }
  const levelled = (h, api) => (h.level ? api.levelName(h.level) + ' ' : '') + KINDS[h.key].what;
  function talk(n, api) {
    const h = n.hire,
      full = api.full(),
      poor = api.purse() < h.pay;
    n.said = n.said || pick(VOICES[h.voice].pitch);
    api.say(
      h.name + ', ' + levelled(h, api),
      n.said +
        '\n\n' +
        dlg('offer.terms', { price: Money.say(h.pay) }) +
        (full ? ' ' + dlg('offer.full') : poor ? ' ' + dlg('offer.poor') : ''),
      [
        {
          label: dlg('offer.hire', { price: Money.short(h.pay) }),
          disabled: full || poor,
          fn: () => {
            api.addMoney(-h.pay);
            api.state().gone.push(h.id);
            n.gone = true;
            api.join({
              key: h.key,
              level: h.level,
              name: h.name,
              hp: null,
              hire: { pay: h.pay, voice: h.voice, until: api.gameMin() + HIRE.week * 1440 }
            });
            api.toast(dlg('offer.hired', { name: h.name }));
          }
        },
        { label: dlg('offer.not-now') }
      ],
      h.key
    );
  }
  // ── on the road with you ──
  const daysLeft = (al, api) => Math.max(0, Math.ceil((al.hire.until - api.gameMin()) / 1440));
  function note(al, api) {
    const d = daysLeft(al, api);
    return al.hire.late ? dlg('yours.owed') : d === 1 ? dlg('yours.one-day') : dlg('yours.days', { days: d });
  }
  function leave(al, api) {
    api.drop(al);
    api.toast(dlg('yours.leaves', { name: al.name }));
  }
  function pay(al, api) {
    api.addMoney(-al.hire.pay);
    // a week from when it ran out, or from now if they've been waiting on it
    al.hire.until = Math.max(al.hire.until, api.gameMin()) + HIRE.week * 1440;
    delete al.hire.late;
  }
  const payChoice = (al, api) => ({
    label: dlg('yours.pay', { price: Money.short(al.hire.pay) }),
    disabled: api.purse() < al.hire.pay,
    fn: () => pay(al, api)
  });
  function allyTalk(al, api) {
    const V = VOICES[al.hire.voice];
    let s = pick(V.any);
    while (s === al.lastLine) s = pick(V.any);
    al.lastLine = s;
    api.say(
      al.name,
      s + '\n\n(' + note(al, api) + '.)',
      [
        payChoice(al, api),
        { label: dlg('yours.part'), fn: () => leave(al, api) },
        { label: dlg('yours.walk-on') }
      ],
      al.key
    );
  }
  // the week's up: they ask, once, when nothing's in front of the map, then wait a day for it and go
  function tick(api) {
    const al = api.allies().find(a => a.hire && api.gameMin() >= a.hire.until);
    if (!al) return;
    if (al.hire.late) return leave(al, api);
    al.hire.late = true;
    al.hire.until = api.gameMin() + HIRE.grace * 1440;
    const V = VOICES[al.hire.voice];
    const p = payChoice(al, api);
    api.say(
      al.name,
      V.due,
      [
        Object.assign(p, {
          fn: () => {
            al.hire.until = api.gameMin();
            pay(al, api);
          }
        }),
        { label: dlg('yours.tomorrow') },
        {
          label: dlg('yours.part'),
          fn: () => {
            leave(al, api);
            api.toast(dlg('yours.last-word', { name: al.name, said: V.off }));
          }
        }
      ],
      al.key
    );
  }
  window.ExploreHire = { innOf, forHire, talk, allyTalk, tick, note, HIRE, KINDS, INNS, NAMES };
})();
