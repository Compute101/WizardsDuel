// ═══════════════════════════════════════════════════════════════════════
// THE BRIAR, ON FOOT (docs/companion-quests-design.md, Act III): what you meet and what you can do in the hexes
// Ysbail's thorns have reached. How they spread is js/briar.js; how a hex looks is js/wood_map.js.
//   begin(api, hex)   the quest lets it loose (js/explore_sylvara.js; 🧪 Test → 🌿 The Briar)
//   tick(api)         its clock, which only runs while you're in the Moriquende
//   onMap(api)        a hex entered: what has changed, and what Sylvara says of it
//   inspect(o, api)   its hearts, walls and canes: burn, unravel, or stand and hold the front
// State: quests.sylvara.briar (js/briar.js's st, plus last, seen, noted). Words: dialogue/briar.md.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('briar');
  const B = () => window.Briar;
  const canonOf = api => (api.quest('forest') || {}).canon || null;
  const stateOf = api => (api.quest('sylvara') || {}).briar || null;
  // the words for each stage (1–3)
  const HERE = [
    null,
    way => dlg('news.here-1', { way }),
    way => dlg('news.here-2', { way }),
    way => dlg('news.here-3', { way })
  ];
  const NEXT_DOOR = [
    null,
    way => dlg('seer.stage-1', { way }),
    way => dlg('seer.stage-2', { way }),
    way => dlg('seer.stage-3', { way })
  ];
  const ON_MAP = [null, () => dlg('map.stage-1'), () => dlg('map.stage-2'), () => dlg('map.stage-3')];
  const HERS = [
    null,
    () => dlg('sylvara.stage-1'),
    () => dlg('sylvara.stage-2'),
    () => dlg('sylvara.stage-3')
  ];
  const isWood = id => /^wood:/.test(String(id || ''));
  const inMoriquende = id => isWood(id) || /^(room:)?elfhome\b/.test(String(id || ''));
  const keyOf = id => String(id).slice(5);
  const hereOf = api => (isWood(api.mapId()) ? keyOf(api.mapId()) : '0,0');
  const WAYS = {
    e: 'east',
    ne: 'north-east',
    nw: 'north-west',
    w: 'west',
    sw: 'south-west',
    se: 'south-east'
  };
  const sylvara = api => api.allies().some(a => a.key === 'sylvara' && !a.wounded);

  function begin(api, hex) {
    const q = api.quest('sylvara'),
      c = canonOf(api);
    if (!c) return null;
    q.briar = Object.assign(B().start(c, hex), { last: null, seen: {}, noted: {} });
    api.forgetMaps('wood');
    api.save();
    return q.briar;
  }

  // ── its clock ──
  function tick(api) {
    const st = stateOf(api);
    if (!st || st.over) return;
    if (!inMoriquende(api.mapId())) {
      st.last = null; // elsewhere it waits
      return;
    }
    const now = api.elapsed();
    if (st.last == null || now < st.last) st.last = now;
    if (now - st.last < 1) return;
    const d = now - st.last;
    st.last = now;
    run(api, d, true);
  }
  function run(api, min, tell) {
    const st = stateOf(api),
      c = canonOf(api);
    const changed = B().pass(st, c, min, hereOf(api));
    if (!changed.length) return;
    api.forgetMaps('wood'); // each is painted afresh as you walk in
    const lost = changed.filter(x => x[1] === 3).map(x => WoodMap.fullName(c, x[0]));
    if (tell && lost.length)
      api.toast(
        lost.length > 1
          ? dlg('news.lost-many', { n: lost.length, where: lost[0] })
          : dlg('news.lost', { where: lost[0] })
      );
    api.save();
  }

  // ── coming into a hex ──
  function onMap(api) {
    const st = stateOf(api),
      c = canonOf(api);
    if (!st || st.over || !c || !isWood(api.mapId())) return;
    if (!c.hexes[keyOf(api.mapId())]) return; // the camp and the heart (js/explore_sylvara.js)
    const k = keyOf(api.mapId()),
      s = B().stage(st, k),
      was = st.seen[k];
    st.seen[k] = s;
    if (!s) return;
    const way = WAYS[B().sidesOf(st, c, k)[0]];
    if (was == null) api.toast(HERE[s](way));
    else if (s > was) api.toast(dlg('news.crept', { way }));
    if (!sylvara(api)) return;
    const say = (id, words) => {
      if (st.noted[id]) return false;
      st.noted[id] = 1;
      api.remark('sylvara', words());
      return true;
    };
    if (say('stage' + s, HERS[s])) return;
    if (c.hexes[k].tree != null && s === 3) say('tree', () => dlg('sylvara.tree-lost'));
  }

  // ── what you can cast at it ──
  const knows = (api, cat, elem) => {
    const m = api.magic();
    if (!m) return true;
    return (
      (m.cats || []).includes(cat) && (!elem || (api.barred() !== elem && (m.elems || []).includes(elem)))
    );
  };
  const rings = api => (api.magic() || { rings: 3 }).rings || 1;
  // set the same hex up again, as it is now, with you where you stand
  function repaint(api) {
    api.forgetMaps('wood');
    return api.go(api.mapId(), api.at());
  }

  // ── its hearts and canes, on the map ──
  function inspect(o, api) {
    if (!/^briar/.test(String(o.lore || ''))) return false;
    const st = stateOf(api);
    if (!st || !isWood(api.mapId()) || o.lore === 'briarShut') return false;
    const k = keyOf(api.mapId()),
      s = B().stage(st, k),
      [name, text] = api.lore(o.lore),
      heart = o.lore === 'briarHeart',
      ch = [];
    if (knows(api, 'damage', 'fire'))
      ch.push({ label: dlg('inspect.burn'), fn: () => cast(o, api, true, heart) });
    if (knows(api, 'dispel'))
      ch.push({ label: dlg('inspect.unravel'), fn: () => cast(o, api, false, heart) });
    if (s === 1 || s === 2) ch.push({ label: dlg('inspect.hold'), fn: () => hold(api) });
    ch.push({ label: dlg('inspect.leave') });
    const left = heart ? s - ((st.hx[k] || {}).dead || []).length : 0;
    api.dialog(
      name,
      text +
        (heart
          ? '\n\n' + (left > 1 ? dlg('inspect.hearts-left', { n: left }) : dlg('inspect.last-heart'))
          : ''),
      ch
    );
    return true;
  }
  async function cast(o, api, fire, heart) {
    if (api.tired()) return api.toast(dlg('inspect.tired'));
    const map = api.mapId(),
      tier = Math.min(rings(api), heart ? 2 : 1);
    const ok = await api.practise(
      fire
        ? { cat: 'damage', elem: 'fire', tier }
        : { cat: 'dispel', elem: (api.homeElem && api.homeElem()) || 'arcane', tier }
    );
    if (api.mapId() !== map) return;
    if (!ok) {
      if (!heart) return api.toast(dlg('inspect.holds'));
      // you've woken what sleeps under it
      api.dialog(dlg('heart.title'), dlg('heart.missed'), [
        {
          label: dlg('heart.fight'),
          fn: () => fight(api, [['thornling'], ['thornling'], ['thornling']], () => {})
        }
      ]);
      return;
    }
    if (!heart) {
      api.removeObj(o);
      api.toast(dlg(fire ? 'inspect.burnt-through' : 'inspect.unravelled'));
      return;
    }
    killHeart(o, api, fire);
  }
  function killHeart(o, api, fire) {
    const st = stateOf(api),
      k = keyOf(api.mapId()),
      s = B().stage(st, k);
    if (fire) {
      // fire works, and the wood round it burns with it
      st.scorch[k] = Math.max(st.scorch[k] || 0, s);
      if (sylvara(api) && !st.noted.fire) {
        st.noted.fire = 1;
        api.regardBy('sylvara', -1);
        setTimeout(() => api.remark('sylvara', dlg('sylvara.fire')), 1500);
      }
    }
    const back = B().killHeart(st, k, o.heart || 0);
    won(api, k, back, fire ? dlg('heart.burnt') : dlg('heart.dead'));
  }
  function won(api, k, back, what) {
    const st = stateOf(api),
      s = B().stage(st, k);
    st.seen[k] = s;
    api.compXp && back && api.compXp(20);
    api.toast(what + ' ' + (!back ? dlg('heart.more') : s ? dlg('heart.back') : dlg('heart.clear')));
    api.save();
    repaint(api).then(() => {
      if (back && sylvara(api) && !st.noted.back) {
        st.noted.back = 1;
        api.remark('sylvara', dlg('sylvara.back'));
      }
    });
  }

  // ── holding a front: they come out of the briar's side of the map in waves; stand, and it goes back a stage ──
  const t = 'thornling',
    H = 'briar_hulk';
  const WAVES = [
    null,
    [
      [[t], [t], [t]],
      [[H], [t], [t]]
    ],
    [
      [[t], [t], [t], [t]],
      [[H], [t], [t]],
      [[H], [t, 1], [t, 1], [t, 1]]
    ]
  ];
  function fight(api, foes, onWin, text) {
    const st = stateOf(api),
      side = B().sidesOf(st, canonOf(api), keyOf(api.mapId()))[0];
    api.battle({
      title: dlg('hold.title'),
      foes: foes.map(([key, level]) => ({ key, level: level || 0 })),
      side,
      text: text || { winTitle: dlg('hold.win-title'), win: dlg('hold.win') },
      onWin,
      onLose: () => api.toast(dlg('hold.lost'))
    });
  }
  function hold(api, n = 0) {
    const st = stateOf(api),
      map = api.mapId(),
      k = keyOf(map),
      s = B().stage(st, k),
      waves = WAVES[s];
    if (!waves) return;
    fight(api, waves[n], () => {
      // a breath, once the battle has let go of the map
      setTimeout(() => {
        if (api.mapId() !== map) return;
        if (n + 1 < waves.length) {
          api.dialog(dlg('hold.title'), n ? dlg('hold.wave-2') : dlg('hold.wave-1'), [
            { label: dlg('hold.stand'), fn: () => hold(api, n + 1) },
            { label: dlg('hold.fall-back') }
          ]);
          return;
        }
        won(api, k, B().pushBack(st, k), dlg('hold.held'));
      }, 900);
    });
  }

  // someone from a hex it has taken, met in the next one east
  function fled(n) {
    if (n.role === 'wood_seer' || n.role === 'wood_talon') return dlg('fled.seer', { name: n.name || '' });
    return n.role === 'wood_elf' ? dlg('fled.elf') : dlg('fled.varg');
  }
  // what a Seer says of the hex next door, if it's in it: for js/explore_wood.js
  function seen(api, k, way) {
    const s = B() && B().stage(stateOf(api), k);
    return s ? NEXT_DOOR[s](way) : null;
  }
  const stageAt = (api, k) => (B() ? B().stage(stateOf(api), k) : 0);
  const onHex = (api, k) =>
    B() && stateOf(api) ? B().onHex(stateOf(api), canonOf(api), k, api.elapsed()) : null;
  // on the wood's map: canes over the hex, thicker by stage
  function drawHex(g, x, y, s, n) {
    g.fillStyle = ['', 'rgba(70,24,52,0.18)', 'rgba(70,24,52,0.42)', 'rgba(50,12,34,0.7)'][n];
    g.fillRect(x - s, y - s, s * 2, s * 2);
    for (let i = 0; i < n * 3; i++) {
      const a = i * 2.4,
        cx = x + Math.cos(a) * s * 0.42,
        cy = y + Math.sin(a) * s * 0.42 + s * 0.2,
        r = s * (0.22 + 0.05 * (i % 3));
      g.lineWidth = Math.max(1.1, s * 0.045);
      g.strokeStyle = '#a04a58';
      g.beginPath();
      g.arc(cx, cy, r, Math.PI * 1.02, Math.PI * 1.98);
      g.stroke();
      g.lineWidth = Math.max(0.7, s * 0.022);
      g.strokeStyle = '#d8c4a4';
      for (const b of [1.2, 1.45, 1.75]) {
        g.beginPath();
        g.moveTo(cx + Math.cos(Math.PI * b) * r, cy + Math.sin(Math.PI * b) * r);
        g.lineTo(cx + Math.cos(Math.PI * b) * r * 1.3, cy + Math.sin(Math.PI * b) * r * 1.3);
        g.stroke();
      }
    }
  }
  const mapNote = (api, k) => {
    const s = stageAt(api, k);
    return s ? ' ' + ON_MAP[s]() : '';
  };

  // ── Ysbail, once Warden of the Wildwood. Painted from an elf hero figure until her art arrives ──
  const LOOK = {
    name: 'Ysbail',
    sex: 'f',
    age: 'young',
    race: 'elf',
    fig: 'elf_woman_7',
    robe: 'Midnight',
    trim: 'Bone',
    hair: 'Silver',
    skin: 'Pale',
    eyes: 'Green',
    elem: 'dark',
    staff: 'Blackthorn',
    topper: ''
  };
  // she never stands alone (numbers to settle with the briar's heart map, js/explore_sylvara.js)
  const COURT = [
    { key: 'ysbail', wizard: true },
    { key: 'briar_hulk', level: 0 },
    { key: 'thornling', level: 1 },
    { key: 'thornling', level: 1 }
  ];
  const YSBAIL = {
    name: 'YSBAIL',
    title: 'The Briar Queen, once Warden of the Wildwood',
    arena: 'forest',
    col: '#a0485a',
    hp: 96,
    phys: { atk: 4 },
    kin: 'briar',
    regrow: { n: 5, cap: 15 },
    mageSight: 0.7,
    forbidden: ['fire', 'water', 'lightning'],
    aiStyle: 'default',
    spells: [
      {
        id: 'strangleroot',
        name: 'Strangleroot',
        icon: '🌿',
        el: {
          cat: 'dispel',
          kind: 'curse',
          elem: 'earth',
          cost: 2,
          tier: 2,
          chance: 0.65,
          holds: 2,
          effect: { type: 'lock', cat: 'damage', rounds: 2, root: true },
          desc: "65%: roots them (no move, no Damage next round), and whoever's beside them"
        }
      },
      {
        id: 'risebriar',
        name: 'Rise, My Dears',
        icon: '🥀',
        el: {
          cat: 'protect',
          kind: 'buff',
          elem: 'earth',
          cost: 3,
          tier: 2,
          effect: {
            type: 'minion',
            minion: 'thornling',
            kind: 'minion',
            soak: 4,
            dmg: 2,
            raise: 2,
            max: 3,
            elem: 'earth'
          },
          desc: 'Two thornlings rise round her'
        }
      },
      {
        id: 'threehundredyears',
        name: 'Three Hundred Years',
        icon: '🥀',
        el: {
          cat: 'damage',
          kind: 'strike',
          elem: 'dark',
          cost: 4,
          power: 15,
          tier: 2,
          dot: { dmg: 2, rounds: 3 },
          desc: 'All of it at once: 15, and 2 a round × 3'
        }
      }
    ]
  };
  async function queen(api) {
    if (api.chars.ysbail) return;
    const P = window.Placeholders;
    if (P) await P.probe(['ysbail']);
    const art = P && P.real('ysbail');
    const d = art ? null : await api.heroDef(LOOK).catch(() => null);
    api.registerChar(
      'ysbail',
      Object.assign({}, YSBAIL, {
        taunts: dlg.list('ysbail.taunts'),
        sprite: art || (d && d.sprite) || 'sprites/sylvara.png',
        face: (art && P.realFace('ysbail')) || (d && d.face) || null
      })
    );
  }

  // ── 🧪 Test → 🌿 The Briar: its menu (js/explore.js sets the year up) ──
  function trial(api) {
    const st = stateOf(api),
      c = canonOf(api);
    const to = s => async () => {
      const all = Object.keys(c.hexes).filter(k => stageAt(api, k) === s && WoodMap.presetOf(c, k));
      if (!all.length) return api.toast(dlg('trial.none'));
      api.forgetMaps('wood');
      api.go('wood:' + all[Math.floor(Math.random() * all.length)], 'start');
    };
    api.dialog(dlg('trial.title'), dlg('trial.text'), [
      { label: dlg('trial.stage-1'), fn: to(1) },
      { label: dlg('trial.stage-2'), fn: to(2) },
      { label: dlg('trial.stage-3'), fn: to(3) },
      {
        label: dlg('trial.days'),
        fn: () => {
          run(api, 3 * 1440, false);
          const all = Object.values(st.hx);
          api.toast(
            dlg('trial.passed', { n: all.filter(h => h.s).length, held: all.filter(h => h.s === 3).length })
          );
          trial(api);
        }
      },
      {
        label: dlg('trial.queen'),
        fn: async () => {
          await queen(api);
          api.battle({ title: 'Ysbail', foes: COURT });
        }
      },
      ...(window.SylvaraQuest
        ? [{ label: SylvaraQuest.menuLabel(), fn: () => SylvaraQuest.trial(api, () => trial(api)) }]
        : []),
      { label: dlg('trial.walk') }
    ]);
  }

  window.ExploreBriar = {
    trial,
    begin,
    tick,
    run,
    onMap,
    inspect,
    hold,
    fight,
    fled,
    seen,
    stageAt,
    onHex,
    drawHex,
    mapNote,
    queen,
    stateOf,
    WAVES,
    COURT
  };
})();
