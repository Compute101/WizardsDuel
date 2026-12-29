// ═══════════════════════════════════════════════════════════════════════
// THE LEDGER OF GRUDGES: Durin's quest (docs/companion-quests-design.md). Played in the Thane's hall at
// Anvilmoot, the hold you built (the walkable Delve, js/delve_map.js) and `delve:old`, the First Delve
// (tools/mapgen/first_delve.js).
//   Act I   the Thane reads the page (once Durin has Rockfall and the hall is open to you). Dagna Tolvar judges
//           your hold while you see to her list: a mug, a drain, a loose stonewake. It isn't enough.
//   Act II  the First Delve (once he has Stonesoul): a roof that comes down on idlers, stone that walks, the
//           last camp of the nine, what Hadrin did, and Kael Ironvein (a duel, Durin's word, or his binding).
//   Act III the Thane's hall again: the bones brought home, Kael heard, or the page torn out.
// State: quests.durin = { started, stage (STAGE), a, b (the mug's two dwarves), mug, drain, wake, door: {map, x,
//   y}, read, tunnel, bones: {1, 2, 3}, kael, brought, ending, binding }. Words: dialogue/durin.md.
// Hooked into ExploreFolk (knows / talk / absent / inspect), the Thane's talk (js/explore_badgers.js), the
// crew's (js/explore.js) and js/explore.js: buildMap, onMap, tick / draw, bindOf (any field fight), trial.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('durin');
  const T = 64,
    DT = 128; // a Delve tile
  const STAGE = { none: 0, hold: 1, below: 2, carry: 3, hall: 4, ended: 5 };
  const XP = { act1: 60, act2: 120, act3: 120 };
  const NAME = { bones: 5, kael: 2, burnt: 3 }; // Anvilmoot's good name: up by, up by, down to
  const REGARD = { bones: 5, kael: 2, burnt: 0 };
  const WARM = 2; // regard enough for his word to count with Kael
  const BONES = { 1: 3, 2: 3, 3: 2 }; // how many lie at each place in the camp
  const HALL = 'room:anvilmoot#hall';
  const PH = () => window.Placeholders || null;
  const q = api => {
    const s = api.quest('durin');
    if (s.stage == null) s.stage = 0;
    s.bones = s.bones || {};
    return s;
  };
  const canonOf = api => (api.quest('mine') || {}).canon || null;
  const withHim = api => api.withYou('durin');
  const old = api => api.mapId() === 'delve:old';
  const layerOf = api => {
    const m = /^delve:(\d)$/.exec(String(api.mapId()));
    return m ? +m[1] : -1;
  };
  const say = (api, who, text, ch) => api.dialog(who, text, ch || []);
  const paras = (...x) => x.filter(Boolean).join('\n\n');
  // a run of speeches, each on its own page with a button to go on, then `end`
  function run(api, lines, end) {
    const [first, ...rest] = lines;
    if (!first) return end && end();
    say(api, first[0], first[1], [{ label: first[2] || dlg('kael.on'), fn: () => run(api, rest, end) }]);
  }
  // once nothing is in front of the map any more (a fight's end screen, a dialog), and still on this map
  function calmly(api, fn) {
    const id = api.mapId(),
      t0 = Date.now();
    let n = 0;
    const tick = () => {
      if (api.mapId() !== id || Date.now() - t0 > 180000) return;
      n = api.calm() ? n + 1 : 0;
      if (n >= 3) return fn();
      setTimeout(tick, 150);
    };
    setTimeout(tick, 150);
  }
  const scene = (api, steps) =>
    window.ExploreCutscene ? ExploreCutscene.play(api, steps) : Promise.resolve(false);

  // ── where things are in the hold you built ──
  const sealed = c => !!(c.heart && c.heart.state === 'seal');
  const deepest = c => {
    for (let z = c.layers.length - 1; z > 0; z--) if (DelveMap.openOf(c, z).size) return z;
    return 0;
  };
  // the First Delve's door: by the Heart's hollow at the bottom, or, if the Heart was walled in, up by the gate
  const doorLayer = c => (sealed(c) ? 0 : deepest(c));
  const doorWhere = c => (sealed(c) || !deepest(c) ? dlg('way.greyhorn') : dlg('way.heart'));
  const wakeLayer = c => Math.min(1, deepest(c));
  // the two dwarves with the mug: the first two whose day's work is nearest the gate
  function quarrel(c) {
    const L = DelveMap.crewLayers(c);
    const two = (c.crew || [])
      .map((d, i) => ({ name: d.name, z: L[i].day }))
      .sort((a, b) => a.z - b.z)
      .slice(0, 2);
    return two.length === 2 ? two : null;
  }
  // the floor you can walk to on this layer, as Delve tiles with their steps from a point
  function walkable(api, from) {
    const F = (api.room().delve || {}).floor;
    if (!F) return [];
    const W = F[0].length,
      seen = new Map(),
      Q = [[Math.floor(from[0] / DT), Math.floor(from[1] / DT), 0]],
      out = [];
    seen.set(Q[0][0] + Q[0][1] * W, 1);
    for (let i = 0; i < Q.length; i++) {
      const [x, y, d] = Q[i],
        px = (x + 0.5) * DT,
        py = (y + 0.5) * DT;
      const open = [-34, 0, 34].every(o => !api.blockedAt(px + o, py) && !api.blockedAt(px, py + o));
      const sides = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ].filter(([a, b]) => (F[y + b] || '')[x + a] === '1');
      if (open) out.push({ x: px, y: py, d, sides: sides.length });
      for (const [a, b] of sides) {
        const k = x + a + (y + b) * W;
        if (!seen.has(k)) {
          seen.set(k, 1);
          Q.push([x + a, y + b, d + 1]);
        }
      }
    }
    return out;
  }
  // a roomy spot about `d` steps in, out of everyone's way (never a stair or the gate)
  function spotAt(api, d, near) {
    const m = api.room(),
      from = m.spawns.gate || m.spawns.start || Object.values(m.spawns)[0];
    // … nor in a doorway or on somebody's furniture
    const things = (m.objects || []).filter(o => !(o[3] && o[3].decal));
    const free = p => !things.some(o => Math.abs(o[1] - p.x) < 74 && o[2] > p.y - 60 && o[2] < p.y + 100);
    const clear = p =>
      free(p) && (m.exits || []).every(e => Math.hypot(e.x + e.w / 2 - p.x, e.y + e.h / 2 - p.y) > 230);
    const L = walkable(api, from).filter(
      p => p.d > 1 && clear(p) && !(near && Math.hypot(p.x - near[0], p.y - near[1]) < 1.6 * DT)
    );
    const score = p =>
      (near ? Math.hypot(p.x - near[0], p.y - near[1]) / DT : Math.abs(p.d - d)) + (p.sides > 2 ? 0 : 4);
    L.sort((a, b) => score(a) - score(b));
    return L[0] || { x: from[0], y: from[1] };
  }

  // ── the First Delve's map: its way out leads back to the door you came by ──
  const special = id => id === 'old';
  async function buildMap(api, getMap) {
    const s = q(api),
      M = await getMap('first_delve'),
      [sx, sy] = M.spawns.stair;
    const back = s.door || { map: 'delve:0', x: null };
    return {
      ...M,
      id: 'delve:old',
      fightText: { winTitle: dlg('fights.wights'), win: dlg('fights.won') },
      npcs: [],
      echoes: s.stage === STAGE.below ? M.echoes : [],
      exits: [
        {
          x: sx - 44,
          y: sy - 40,
          w: 88,
          h: 60,
          label: dlg('way.up'),
          to: { map: back.map, spawn: back.x == null ? 'gate' : [back.x, back.y + 50] }
        }
      ]
    };
  }

  // ── its people ──
  const PEOPLE = {
    dur_tolvar: { name: 'Dagna Tolvar', scale: 0.74 },
    dur_kael: { name: 'Kael Ironvein', scale: 1 },
    dur_wake: { name: () => dlg('wake.name'), fighter: 'mine_stonewake', scale: 1.3 }
  };
  const OWN_ART = ['dur_tolvar', 'dur_kael'];
  const LOOKS = {
    dur_tolvar: {
      name: 'Dagna',
      sex: 'f',
      age: 'middle',
      race: 'dwarf',
      fig: 'dwarf_mid_woman_2',
      robe: 'Midnight',
      trim: 'Bone',
      hair: 'Silver',
      skin: 'Fair',
      eyes: 'Grey',
      elem: 'earth',
      staff: 'Ash',
      topper: '',
      plain: true
    },
    dur_kael: {
      name: 'Kael',
      sex: 'm',
      age: 'old',
      race: 'dwarf',
      fig: 'dwarf_old_man_1',
      robe: 'Ash',
      trim: 'Black',
      hair: 'Silver',
      skin: 'Pale',
      eyes: 'Amber',
      elem: 'earth',
      staff: 'Driftwood',
      topper: '',
      plain: true
    }
  };
  const painted = {}; // role → { sprite, face }
  // Kael as a foe: half dwarf, half stone (numbers: docs/companion-quests-design.md)
  const KAEL = {
    name: 'KAEL IRONVEIN',
    title: 'The ninth of the nine',
    arena: 'mine',
    col: '#a8a098',
    hp: 45,
    phys: { atk: 6 },
    spriteHeight: 1,
    forbidden: ['air', 'lightning', 'fire'],
    aiStyle: 'grudge',
    skin: {
      id: 'stoneskin',
      name: 'Living Stone',
      share: 'self',
      icon: '🪨',
      cost: 3,
      soak: 24,
      col: '#a8a098',
      alpha: 0.45,
      shine: 0.25
    },
    spells: [
      {
        id: 'kael_door',
        name: 'The Shut Door',
        icon: '⛰️',
        el: {
          cat: 'protect',
          kind: 'ward',
          elem: 'earth',
          cost: 4,
          power: 28,
          tier: 2,
          desc: 'Earth ward of 28'
        }
      },
      {
        id: 'kael_yard',
        name: 'One Yard of Rock',
        icon: '🪨',
        el: {
          cat: 'damage',
          kind: 'strike',
          elem: 'earth',
          cost: 5,
          power: 17,
          tier: 2,
          desc: '17 earth: the wall comes to you'
        }
      },
      {
        id: 'kael_leftbelow',
        name: 'Left Below',
        icon: '🕯',
        el: {
          cat: 'damage',
          kind: 'strike',
          elem: 'dark',
          cost: 4,
          power: 10,
          tier: 2,
          dot: { dmg: 3, rounds: 3 },
          desc: 'The dark, and how long it lasted: 10, and 3 a round × 3'
        }
      }
    ]
  };
  // his far half gone to rock: grey, with seams in it (the stand-in's; the real art has its own)
  function turnToStone(src) {
    if (!src) return src;
    return new Promise(res => {
      const im = new Image();
      im.onerror = () => res(src);
      im.onload = () => {
        const w = im.naturalWidth,
          h = im.naturalHeight,
          c = document.createElement('canvas'),
          g = c.getContext('2d');
        c.width = w;
        c.height = h;
        g.drawImage(im, 0, 0);
        const half = document.createElement('canvas'),
          k = half.getContext('2d');
        half.width = w;
        half.height = h;
        k.filter = 'grayscale(1) contrast(1.15) brightness(1.25)';
        k.drawImage(im, 0, 0);
        k.filter = 'none';
        k.globalCompositeOperation = 'source-atop';
        k.fillStyle = 'rgba(120,112,130,0.3)';
        k.fillRect(0, 0, w, h);
        k.strokeStyle = 'rgba(24,20,30,0.75)';
        k.lineWidth = Math.max(1.5, w / 130);
        for (let i = 0; i < 9; i++) {
          let x = w * (0.52 + ((i * 0.37) % 0.42)),
            y = (h * i) / 9;
          k.beginPath();
          k.moveTo(x, y);
          for (let j = 0; j < 5; j++) k.lineTo((x += w * 0.05 * Math.sin(i * 3 + j * 2.1)), (y += h * 0.045));
          k.stroke();
        }
        // kept only on his far side, along a ragged line
        k.globalCompositeOperation = 'destination-in';
        k.beginPath();
        k.moveTo(w, 0);
        for (let i = 0; i <= 14; i++) k.lineTo(w * (0.52 + (i % 2 ? 0.035 : -0.03)), (h * i) / 14);
        k.lineTo(w, h);
        k.fill();
        g.globalCompositeOperation = 'source-atop';
        g.drawImage(half, 0, 0);
        res(c.toDataURL());
      };
      im.src = src;
    });
  }
  async function prep(api) {
    const s = api.quest('durin');
    if (!s.started) return;
    const P = PH();
    if (P) await P.probe(OWN_ART);
    for (const r of OWN_ART) {
      if (painted[r]) continue;
      if (P && P.real(r)) painted[r] = { sprite: P.real(r), face: P.realFace(r) };
      else {
        const d = await api.heroDef(LOOKS[r]).catch(() => null);
        const f = r === 'dur_kael' ? turnToStone : x => x;
        painted[r] = { sprite: await f((d && d.sprite) || 'sprites/durin.png'), face: await f(d && d.face) };
      }
    }
    if (!api.chars.kael)
      api.registerChar('kael', { ...KAEL, taunts: dlg.list('kael.taunts'), ...painted.dur_kael });
  }
  const knows = role => !!PEOPLE[role];
  const title = n => {
    const N = PEOPLE[n.role].name;
    return typeof N === 'function' ? N() : N;
  };
  const sprite = (n, api) => {
    const f = PEOPLE[n.role].fighter;
    return f ? api.fighters[f].sprite : (painted[n.role] || {}).sprite || null;
  };
  const face = (n, api) => {
    const f = PEOPLE[n.role].fighter;
    return f ? api.fighters[f].face : (painted[n.role] || {}).face || null;
  };
  const placeholder = n => OWN_ART.includes(n.role) && !(PH() && PH().real(n.role));
  function absent(n, api) {
    const s = q(api);
    switch (n.role) {
      case 'dur_tolvar':
        return !s.started;
      case 'dur_wake':
        return s.stage !== STAGE.hold || !s.met || !!s.wake;
      default:
        return false;
    }
  }

  // ── Act I: the Thane's hall (js/explore_badgers.js asks here first; true if it took the talk) ──
  const canBegin = api => {
    const s = q(api);
    return !s.started && !!canonOf(api) && withHim(api) && api.compKnows('durin', 'rockfall');
  };
  const THANE = 'The Thane, Or Khanvil';
  function thane(n, api, base) {
    const s = q(api),
      other = { label: dlg('hall.other'), fn: base };
    if (!withHim(api)) return false;
    if (canBegin(api)) {
      say(api, THANE, dlg('hall.hello'), [
        { label: dlg('hall.read'), fn: () => page(api) },
        { label: dlg('hall.later') },
        other
      ]);
      return true;
    }
    if (s.stage === STAGE.hold || s.stage === STAGE.below || s.stage === STAGE.carry) {
      say(api, THANE, dlg('hall.still'), [other]);
      return true;
    }
    if (s.stage === STAGE.hall) {
      judgement(api, base);
      return true;
    }
    return false;
  }
  function page(api) {
    run(
      api,
      [
        [THANE, dlg('hall.page')],
        [THANE, dlg('hall.page-2'), dlg('hall.agree')]
      ],
      () => {
        const s = q(api),
          c = canonOf(api);
        s.started = true;
        s.stage = STAGE.hold;
        const two = quarrel(c);
        if (two) [s.a, s.b] = two;
        else s.mug = 1; // a crew of one can't fall out over a mug
        api.quest('mine').canonOffer = null; // the hold stays as it is from here
        api.toast(dlg('hall.begun'));
        api.save();
        prep(api);
      }
    );
  }

  // ── Act I: your hold ──
  const jobs = s => ['mug', 'drain', 'wake'].filter(k => s[k]).length;
  function jobDone(api, k) {
    const s = q(api);
    if (s[k]) return;
    s[k] = 1;
    api.save();
  }
  function tolvar(n, api) {
    const s = q(api),
      c = canonOf(api),
      who = title(n);
    if (s.stage === STAGE.ended)
      return say(
        api,
        who,
        {
          bones: () => dlg('tolvar.after-bones'),
          kael: () => dlg('tolvar.after-kael'),
          burnt: () => dlg('tolvar.after-burnt')
        }[s.ending]()
      );
    if (s.stage > STAGE.hold) return say(api, who, dlg('tolvar.after-below'));
    if (!s.met) {
      const dead = (c.dead || []).length,
        E = c.ending || {};
      return run(
        api,
        [
          [who, dlg('tolvar.hello')],
          [
            who,
            dlg('tolvar.reads', {
              name: E.name || 'a Hold',
              stars: E.stars || 0,
              dead: dead ? dlg('tolvar.dead-some', { n: dead }) : dlg('tolvar.dead-none')
            })
          ],
          [who, dlg('tolvar.list'), dlg('tolvar.list-go')]
        ],
        () => {
          s.met = 1;
          api.toast(dlg('tolvar.list-toast'));
          api.save();
          onMap(api);
        }
      );
    }
    if (jobs(s) < 3) return say(api, who, dlg('tolvar.not-yet', { n: jobs(s) }));
    run(
      api,
      [
        [who, dlg('tolvar.verdict')],
        ['Durin', dlg('tolvar.verdict-durin'), dlg('tolvar.verdict-go')]
      ],
      () => {
        s.stage = STAGE.below;
        api.compXp(XP.act1);
        api.toast(
          ready2(api) ? dlg('tolvar.verdict-toast', { where: doorWhere(c) }) : dlg('tolvar.verdict-wait')
        );
        api.save();
        onMap(api);
      }
    );
  }
  const ready2 = api => api.compKnows('durin', 'stonesoul');
  // the mug: asked of the crew themselves (js/explore.js asks here before js/delve_crew.js); true if it's taken
  function crewTalk(n, api) {
    const s = q(api);
    if (s.stage !== STAGE.hold || !s.met || s.mug || !withHim(api) || n.asleep || !s.a) return false;
    const is = k => n.dw.name === s[k].name,
      a = first(s.a.name),
      b = first(s.b.name);
    if (!is('a') && !is('b')) return false;
    n.talking = true;
    const free = () => (n.talking = false);
    setTimeout(free, 15000);
    if (is('a') || !s.heard) {
      if (is('a')) s.heard = 1;
      say(api, n.dw.name, is('a') ? dlg('mug.first', { a, b }) : dlg('mug.find-first', { a, b }), [
        { label: dlg('mug.leave'), fn: free }
      ]);
      return true;
    }
    say(api, n.dw.name, dlg('mug.second', { a, b }), [
      {
        label: dlg('mug.turn-over'),
        fn: () => {
          free();
          jobDone(api, 'mug');
          say(api, 'Durin', dlg('mug.underneath', { b }));
          api.toast(dlg('mug.done'));
        }
      },
      { label: dlg('mug.leave'), fn: free }
    ]);
    return true;
  }
  const first = name => String(name).split(' ')[0];
  function drain(api) {
    const who = dlg('drain.name');
    const done = text => {
      jobDone(api, 'drain');
      api.dropProp('dur_drain');
      say(api, who, text);
      api.toast(dlg('drain.done'));
    };
    say(api, who, dlg('drain.look'), [
      {
        label: dlg('drain.arm'),
        fn: () => {
          api.hurt(3);
          done(dlg('drain.arm-done'));
        }
      },
      {
        label: dlg('drain.cast'),
        disabled: api.tired(),
        fn: async () => {
          const ok = await api.practise({
            cat: 'damage',
            elem: (api.homeElem && api.homeElem()) || 'arcane',
            tier: 1
          });
          if (layerOf(api) !== 0) return;
          if (ok) done(dlg('drain.cast-done'));
          else say(api, who, dlg('drain.cast-miss'));
        }
      },
      { label: dlg('drain.later') }
    ]);
  }
  function wake(n, api) {
    if (!withHim(api)) return api.toast(dlg('way.alone'));
    say(api, 'Durin', dlg('wake.look'), [
      {
        label: dlg('wake.fight'),
        fn: () =>
          api.battle({
            title: dlg('wake.title'),
            from: 'dur_wake',
            foes: [{ key: 'mine_stonewake', level: 0 }],
            text: { winTitle: dlg('wake.title'), win: dlg('wake.win') },
            onWin: () => {
              jobDone(api, 'wake');
              api.toast(dlg('wake.done'));
            },
            onLose: () => api.toast(dlg('wake.lose'))
          })
      },
      { label: dlg('wake.later') }
    ]);
  }

  // ── Act II: the First Delve ──
  function door(api) {
    const s = q(api);
    if (!withHim(api)) return api.toast(dlg('way.alone'));
    if (!ready2(api)) return say(api, 'Durin', dlg('his.below-not-yet'));
    say(api, dlg('way.door-title'), s.been ? dlg('way.stair') : dlg('way.door'), [
      { label: dlg('way.open'), fn: () => api.go('delve:old', 'start') },
      { label: dlg('way.stay') }
    ]);
  }
  const nBones = s => Object.keys(BONES).reduce((n, k) => n + (s.bones[k] ? BONES[k] : 0), 0);
  function bones(api, i) {
    const s = q(api);
    say(
      api,
      dlg('camp.bones-title'),
      [dlg('camp.bones-1'), dlg('camp.bones-2'), dlg('camp.bones-3')][i - 1],
      [
        {
          label: dlg('camp.gather'),
          fn: () => {
            s.bones[i] = 1;
            api.dropProp('dur_bones' + i);
            const n = nBones(s);
            api.toast(n === 8 ? dlg('camp.all') : dlg('camp.gathered', { n }));
            api.save();
          }
        },
        { label: dlg('camp.tap-leave') }
      ]
    );
  }
  function ledger(api) {
    const s = q(api),
      who = dlg('camp.ledger-title');
    run(
      api,
      [
        [who, dlg('camp.ledger')],
        [who, dlg('camp.ledger-2'), dlg('camp.ledger-shut')]
      ],
      () => {
        if (s.read) return;
        s.read = 1;
        api.toast(dlg('camp.ledger-toast'));
        api.save();
      }
    );
  }
  function tap(api) {
    const s = q(api),
      who = dlg('camp.tap-title');
    if (s.tunnel) return say(api, 'Durin', dlg('camp.tap-through'));
    say(api, who, dlg('camp.tap'), [
      {
        label: dlg('camp.tap-dig'),
        fn: async () => {
          if (!withHim(api)) return api.toast(dlg('way.alone'));
          const [x, y] = api.room().spawns.tap,
            hit = [
              ['fx', 'dust', { x, y, dur: 1.4, col: '#8a8078' }],
              ['fx', 'burst', { x, y: y - 30, n: 18, col: '#b8aca0', speed: 170 }],
              ['shake', 5],
              ['wait', 0.55]
            ];
          await scene(api, [
            ['bars', true],
            ['cam', x - 60, y, 1.5, 1],
            ...hit,
            ...hit,
            ...hit,
            ...hit,
            ['bars', false]
          ]);
          s.tunnel = 1;
          api.save();
          run(
            api,
            [
              ['Durin', dlg('camp.tap-through')],
              ['Durin', dlg('camp.tap-through-2'), dlg('camp.tap-sit')]
            ],
            () => {
              api.toast(dlg('camp.tap-toast'));
              if (api.withYou('sylvara')) api.remark('sylvara', dlg('camp.sylvara'));
            }
          );
        }
      },
      { label: dlg('camp.tap-leave') }
    ]);
  }
  function kael(n, api) {
    const s = q(api),
      who = title(n);
    if (/^delve:\d$/.test(api.mapId())) {
      const L = [dlg('kael.home-1'), dlg('kael.home-2'), dlg('kael.home-3')];
      s.chat = ((s.chat == null ? -1 : s.chat) + 1) % L.length;
      return say(api, who, L[s.chat]);
    }
    if (s.stage === STAGE.carry) return choice(api);
    if (s.stage > STAGE.carry) return say(api, who, dlg('kael.below-after'));
    if (!withHim(api)) return say(api, who, dlg('kael.alone'));
    const warm = api.regard('durin') >= WARM;
    const ch = [
      {
        label: !s.tunnel ? dlg('kael.talk-no-tunnel') : warm ? dlg('kael.talk') : dlg('kael.talk-cold'),
        disabled: !s.tunnel || !warm,
        fn: () =>
          settled(api, 'talked', [
            ['Durin', dlg('kael.talked-1')],
            [who, dlg('kael.talked-2')]
          ])
      },
      { label: dlg('kael.duel'), fn: () => duel(api) },
      { label: dlg('kael.bind'), fn: () => binding(api) },
      { label: dlg('kael.leave') }
    ];
    if (s.spoke) return say(api, who, dlg('kael.again'), ch);
    s.spoke = 1;
    run(api, [[who, dlg('kael.hello')]], () => say(api, who, dlg('kael.hello-2'), ch));
  }
  const lost = api => {
    api.toast(dlg('kael.duel-lose'));
    calmly(api, () => api.go('delve:old', 'camp'));
  };
  function duel(api) {
    api.battle({
      screen: 'duel', // one against one
      foes: [{ key: 'kael', wizard: true, name: 'Kael Ironvein' }],
      allies: [],
      text: {
        winTitle: dlg('kael.duel-title'),
        win: dlg('kael.duel-win'),
        loseTitle: dlg('kael.duel-title'),
        lose: dlg('kael.duel-lose')
      },
      onWin: () => fell(api, false),
      onLose: () => lost(api)
    });
  }
  function binding(api) {
    api.battle({
      title: dlg('kael.bind-title'),
      from: 'dur_kael',
      bind: { ...BIND, runes: { rune: 3 } }, // enough for him, whoever's worn down first
      foes: [
        { key: 'kael', wizard: true, name: 'Kael Ironvein' },
        { key: 'mine_stonewake', level: 0 },
        { key: 'mine_wight', level: 0 }
      ],
      text: { winTitle: dlg('kael.bind-title'), win: dlg('kael.duel-win') },
      onWin: res => fell(api, !!(res && res.info && res.info.bound.includes(0))),
      onLose: () => lost(api)
    });
  }
  const fell = (api, bound) =>
    settled(api, bound ? 'bound' : 'beaten', [
      ['Kael Ironvein', bound ? dlg('kael.bound') : dlg('kael.beaten')]
    ]);
  // it's kept at once, so walking off in the middle of what's said loses nothing
  function settled(api, how, lines) {
    const s = q(api);
    if (s.stage !== STAGE.below) return;
    s.kael = how;
    s.stage = STAGE.carry;
    s.binding = 1;
    api.compXp(XP.act2);
    api.forgetMaps('delve');
    api.clearFoes();
    api.save();
    run(
      api,
      [
        ...lines,
        how !== 'talked' && ['Durin', s.tunnel ? dlg('kael.then-tunnel') : dlg('kael.then-look')],
        ['Kael Ironvein', dlg('kael.binding')]
      ].filter(Boolean),
      () => {
        api.toast(dlg('kael.binding-toast'));
        choice(api);
      }
    );
  }
  function choice(api) {
    const s = q(api),
      all = nBones(s) === 8;
    if (!withHim(api)) return say(api, 'Kael Ironvein', dlg('kael.alone'));
    const up = how => () =>
      run(api, [['Kael Ironvein', how === 'kael' ? dlg('kael.chose-up') : dlg('kael.chose-bones')]], () => {
        s.brought = how;
        s.stage = STAGE.hall;
        if (how === 'kael') api.dropNpc('dur_kael');
        api.toast(dlg('kael.hall-toast'));
        api.save();
      });
    say(api, 'Kael Ironvein', dlg('kael.choice'), [
      { label: all ? dlg('kael.bones') : dlg('kael.bones-not-yet'), disabled: !all, fn: up('bones') },
      { label: dlg('kael.up'), fn: up('kael') },
      { label: dlg('kael.think') }
    ]);
  }

  // ── Act III: the hall ──
  function judgement(api, base) {
    const s = q(api),
      theBones = s.brought === 'bones';
    const ask = () =>
      say(api, THANE, theBones ? dlg('hall.ready-bones') : dlg('hall.ready-kael'), [
        theBones
          ? { label: dlg('hall.strike'), fn: () => ending(api, 'bones') }
          : { label: dlg('hall.hear'), fn: () => ending(api, 'kael') },
        {
          label: dlg('hall.tear'),
          fn: () =>
            say(api, 'Durin', dlg('hall.tear-sure'), [
              { label: dlg('hall.tear-go'), fn: () => ending(api, 'burnt') },
              { label: dlg('hall.tear-back'), fn: ask }
            ])
        },
        { label: dlg('hall.wait') },
        { label: dlg('hall.other'), fn: base }
      ]);
    if (!theBones) kaelInHall(api);
    run(api, [[THANE, dlg('hall.ready')]], ask);
  }
  const thaneAt = api => {
    const t = (api.room().npcs || []).find(n => n.role === 'am_thane');
    return t ? [t.x, t.y] : api.at();
  };
  function kaelInHall(api) {
    const [x, y] = thaneAt(api);
    api.addNpc({ role: 'dur_kael', x: x + 104, y: y + 64, face: -1, scale: PEOPLE.dur_kael.scale });
  }
  function endScene(api, how) {
    const [x, y] = thaneAt(api),
      K = 'Kael Ironvein';
    const open = card => [
      ['bars', true],
      ['title', card, '', 2.8],
      ['cam', x + 30, y + 20, 1.5, 1.8]
    ];
    if (how === 'bones')
      return [
        ...open(dlg('endings.card-bones')),
        ['say', THANE, dlg('endings.bones-1')],
        ['say', '', dlg('endings.bones-2')],
        ['fx', 'glow', { x, y: y - 30, r: 130, col: '#ffd36a', dur: 6 }],
        ['fx', 'ring', { x, y, r: 260, col: '#ffd36a', dur: 1.8 }],
        ['camHero', 1.6, 1.2],
        ['say', 'Durin', dlg('endings.bones-3')],
        ['bars', false]
      ];
    if (how === 'kael')
      return [
        ...open(dlg('endings.card-kael')),
        ['say', K, dlg('endings.kael-1')],
        ['dim', 0.5, 1.6],
        ['say', THANE, dlg('endings.kael-2')],
        ['fx', 'glow', { x: x + 104, y: y + 30, r: 110, col: '#c8b8a0', dur: 6 }],
        ['camHero', 1.6, 1.2],
        ['say', 'Durin', dlg('endings.kael-3')],
        ['bars', false]
      ];
    return [
      ...open(dlg('endings.card-burnt')),
      ['say', '', dlg('endings.burnt-1')],
      ['fx', 'glow', { x, y: y + 20, r: 150, col: '#ff7a2a', dur: 7, pulse: 9 }],
      ['fx', 'embers', { x, y: y + 20, w: 60, dur: 6, rate: 70, up: 160, col: '#ff8a30' }],
      ['say', '', dlg('endings.burnt-2')],
      ['dim', 0.6, 2],
      ['camHero', 1.6, 1.2],
      ['say', 'Durin', dlg('endings.burnt-3')],
      ['bars', false]
    ];
  }
  async function ending(api, how) {
    const s = q(api);
    if (s.stage !== STAGE.hall) return;
    s.stage = STAGE.ended;
    s.ending = how;
    s.binding = 1;
    api.regardBy('durin', REGARD[how]);
    api.compXp(XP.act3);
    api.deed('dur_' + how);
    const good = window.ExploreBadgers;
    if (how === 'burnt') {
      const B = api.quest('badgers').S;
      if (good && B) {
        good.name(api, Math.min(0, NAME.burnt - (B.standing || 0)));
        B.hall = false; // the gate shuts; it opens again when your name's back to Welcome
      }
    } else if (good) good.name(api, NAME[how]);
    api.forgetMaps('delve');
    api.save();
    await scene(api, endScene(api, how));
    if (how === 'burnt') {
      await api.fadeThrough();
      await api.go('anvilmoot', 'road');
      calmly(api, () => thanks(api));
    } else
      run(api, [[THANE, how === 'bones' ? dlg('hall.after-bones') : dlg('hall.after-kael')]], () =>
        thanks(api)
      );
  }
  function thanks(api) {
    const s = q(api);
    if (s.thanked) return;
    say(api, 'Durin', dlg('endings.topper'), [
      {
        label: dlg('endings.thank'),
        fn: () => {
          s.thanked = 1; // till then he offers it again next time you're here
          api.save();
          api.earnTopper('runestone', 'Durin');
          api.toast(dlg('endings.learnt'));
        }
      }
    ]);
  }

  // ── Durin's binding, for any field fight (js/explore.js puts it on the fight's `bind`; exploreBind in
  // js/game.js does it): one a fight while he's about his errand underground, two anywhere with the Old Binding ──
  const RUNES = { quest: 1, old: 2 };
  // a strong Echo takes both runes: two weak ones a fight, or one of those (tools/qa/durin.js sim binding)
  const STRONG = Object.fromEntries(
    ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'].map(e => [
      'echo_' + e + '_strong',
      2
    ])
  );
  const BIND = { cost: STRONG, by: 'durin', never: ['mine_heart', 'echo_clemency'], also: ['kael'] };
  function bindOf(api) {
    const s = api.quest('durin');
    if (!s || !s.started || !withHim(api)) return null;
    const n = s.binding ? RUNES.old : s.stage >= STAGE.hold && /^delve:/.test(api.mapId()) ? RUNES.quest : 0;
    return n ? { ...BIND, runes: { rune: n } } : null;
  }

  // ── the roof of the cracked gallery: a tile you stand about on comes down on you. Walk on and it misses ──
  const FALL = { warn: 0.8, hit: 1.9, rest: 7, hurt: 5 };
  let falls = {}, // 'x,y' → { t: seconds since you stepped on it, hit }
    fallMap = null;
  function tick(api, dt) {
    if (!old(api)) {
      if (fallMap) ((falls = {}), (fallMap = null));
      return;
    }
    const m = api.room();
    fallMap = m;
    if (!m._cracks) m._cracks = new Set((m.cracks || []).map(c => c.join()));
    const [x, y] = api.at(),
      s = q(api),
      c0 = m.spawns.camp;
    if (!s.camp && s.stage < STAGE.hall && Math.hypot(x - c0[0], y - c0[1]) < 260) {
      s.camp = 1;
      api.remark('durin', dlg('camp.arrive'));
    }
    const k = Math.floor(x / DT) + ',' + Math.floor(y / DT);
    if (m._cracks.has(k) && !falls[k] && api.calm()) falls[k] = { t: 0 };
    for (const c in falls) {
      const f = falls[c],
        was = f.t;
      f.t += dt;
      if (was < FALL.warn && f.t >= FALL.warn && c === k) {
        if (!s.dust) {
          s.dust = 1;
          api.toast(dlg('roof.warn'));
        }
      }
      if (!f.hit && f.t >= FALL.hit) {
        f.hit = 1;
        if (c === k) {
          api.hurt(FALL.hurt);
          api.toast(dlg('roof.hit', { n: FALL.hurt }));
        }
      }
      if (f.t > FALL.rest) delete falls[c];
    }
  }
  // the east wall of the camp: days of tapping, tallied in chalk by fives; or the end of Hadrin's tunnel
  function eastWall(g, [tx, ty], open) {
    const x0 = (Math.floor(tx / DT) + 1) * DT + 14,
      y0 = Math.floor(ty / DT) * DT + 30;
    g.save();
    if (open) {
      g.fillStyle = '#5a5058';
      g.beginPath();
      g.ellipse(x0 + 40, y0 + 40, 35, 47, 0.06, 0, 6.29);
      g.fill();
      g.fillStyle = '#08070b';
      g.beginPath();
      g.ellipse(x0 + 42, y0 + 42, 27, 39, 0.06, 0, 6.29);
      g.fill();
      const f = g.createRadialGradient(x0 + 44, y0 + 50, 0, x0 + 44, y0 + 50, 24);
      f.addColorStop(0, 'rgba(255,190,110,0.55)');
      f.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = f; // one of his lamp-niches, still oiled
      g.fillRect(x0 + 18, y0 + 24, 52, 52);
    } else {
      g.strokeStyle = 'rgba(236,230,214,0.85)';
      g.lineWidth = 2;
      g.beginPath();
      for (let r = 0; r < 5; r++)
        for (let k = 0; k < 4; k++) {
          const x = x0 + k * 25,
            y = y0 + r * 17;
          for (let i = 0; i < 4; i++) {
            g.moveTo(x + i * 4, y);
            g.lineTo(x + i * 4 + Math.sin(r * 7 + k * 3 + i) * 1.4, y + 11);
          }
          g.moveTo(x - 3, y + 9);
          g.lineTo(x + 15, y + 2);
        }
      g.stroke();
    }
    g.restore();
  }
  // drawn over the floor: the shadow spreading, the rock coming down, what's left of it
  function draw(g, api) {
    if (!old(api)) return;
    eastWall(g, api.room().spawns.tap, q(api).tunnel);
    for (const c in falls) {
      const f = falls[c],
        [cx, cy] = c.split(',').map(Number),
        x = (cx + 0.5) * DT,
        y = (cy + 0.5) * DT + 16,
        k = Math.min(1, f.t / FALL.hit);
      g.save();
      if (!f.hit) {
        g.fillStyle = 'rgba(0,0,0,' + 0.5 * k + ')';
        g.beginPath();
        g.ellipse(x, y, 14 + 34 * k, 7 + 15 * k, 0, 0, 6.29);
        g.fill();
        g.fillStyle = 'rgba(200,188,170,0.7)';
        for (let i = 0; i < 9; i++) {
          const p = (f.t * 1.4 + i * 0.37) % 1;
          g.fillRect(x + Math.sin(i * 2.4) * 40, y - 150 + p * 150, 2, 5);
        }
        const d = (f.t - FALL.hit + 0.35) / 0.35;
        if (d > 0) api.piece('amBoulder1', x, y - 260 * (1 - d), 1, 0.7);
      } else {
        g.globalAlpha = Math.max(0, Math.min(1, (FALL.rest - f.t) / 1.2));
        const a = g.globalAlpha;
        api.piece('amBoulder2', x - 24, y + 4, a, 0.4);
        api.piece('amBoulder1', x, y + 14, a, 0.7);
        api.piece('amBoulder2', x + 30, y + 20, a, 0.35);
      }
      g.restore();
    }
  }

  // ── things you look at ──
  function inspect(o, api) {
    switch (o.lore) {
      case 'dq:dur_drain':
        drain(api);
        return true;
      case 'dq:dur_door':
        door(api);
        return true;
      case 'dq:dur_ledger':
        ledger(api);
        return true;
      case 'dq:dur_tap':
        tap(api);
        return true;
      case 'dq:dur_bones1':
      case 'dq:dur_bones2':
      case 'dq:dur_bones3':
        bones(api, +o.lore.slice(-1));
        return true;
    }
    return false;
  }
  function talk(n, api) {
    if (n.role === 'dur_tolvar') return tolvar(n, api);
    if (n.role === 'dur_wake') return wake(n, api);
    return kael(n, api);
  }
  // Durin's own word on it, when you talk to him
  function allyChoices(al, api) {
    if (!al || al.key !== 'durin' || !canonOf(api)) return [];
    const s = q(api);
    const line = () => {
      switch (s.stage) {
        case STAGE.none:
          return api.compKnows('durin', 'rockfall') ? dlg('his.thane') : dlg('his.quiet');
        case STAGE.hold:
          return jobs(s) < 3 ? dlg('his.hold') : dlg('his.verdict');
        case STAGE.below:
          return !ready2(api)
            ? dlg('his.below-not-yet')
            : !old(api)
              ? dlg('his.below')
              : s.read
                ? dlg('his.kael')
                : dlg('his.inside');
        case STAGE.carry:
          return dlg('his.carry');
        case STAGE.hall:
          return dlg('his.hall');
      }
      return {
        bones: () => dlg('his.done-bones'),
        kael: () => dlg('his.done-kael'),
        burnt: () => dlg('his.done-burnt')
      }[s.ending]();
    };
    return [{ label: dlg('his.ask'), fn: () => say(api, al.name, line()) }];
  }

  // ── coming into a map ──
  function onMap(api) {
    const s = q(api),
      id = api.mapId(),
      c = canonOf(api);
    if (!c) return;
    if (id === 'anvilmoot') {
      if (canBegin(api) && !s.told && window.ExploreBadgers && ExploreBadgers.hallOpen(api)) {
        s.told = 1;
        api.toast(dlg('hall.come'));
      }
      if (s.stage === STAGE.ended && !s.thanked) calmly(api, () => thanks(api));
      return;
    }
    if (id === HALL && s.stage === STAGE.ended && !s.thanked) return calmly(api, () => thanks(api));
    if (!s.started) return;
    if (id === 'delve:old') return comeBelow(api, s);
    const z = layerOf(api);
    if (z < 0) return;
    const m = api.room();
    if (z === 0) {
      const g = spotAt(api, 0, m.spawns.gate);
      api.addNpc({ role: 'dur_tolvar', x: g.x, y: g.y - 10, face: 1, scale: PEOPLE.dur_tolvar.scale });
      if (s.stage === STAGE.hold && s.met && !s.drain) {
        const p = spotAt(api, 9);
        api.addProp({
          id: 'dur_drain',
          kind: 'drainGrate',
          x: p.x,
          y: p.y + 20,
          title: '',
          text: '',
          scale: 0.42,
          decal: true
        });
      }
      if (s.stage === STAGE.ended && s.ending === 'bones') {
        const p = spotAt(api, 4);
        api.addProp({
          id: 'dur_nine',
          kind: 'dvPlaque',
          x: p.x,
          y: p.y + 24,
          title: dlg('endings.stone-title'),
          text: dlg('endings.stone'),
          scale: 0.36
        });
      }
      if ((s.stage === STAGE.ended && s.ending !== 'bones' && s.brought === 'kael') || atHome(s)) {
        const p = spotAt(api, 3);
        api.addNpc({ role: 'dur_kael', x: p.x, y: p.y, face: -1, scale: PEOPLE.dur_kael.scale });
      }
    }
    if (z === wakeLayer(c) && s.stage === STAGE.hold && s.met && !s.wake) {
      const p = spotAt(api, 12);
      api.addNpc({ role: 'dur_wake', x: p.x, y: p.y, face: 1, scale: PEOPLE.dur_wake.scale });
    }
    if (z === doorLayer(c) && s.stage >= STAGE.below) {
      const W = c.W,
        h = c.heart && [((c.heart.c % W) + 0.5) * DT, ((Math.floor(c.heart.c / W) % c.STRIDE) + 0.5) * DT];
      const p = z && h ? spotAt(api, 0, h) : spotAt(api, 6);
      s.door = { map: id, x: p.x, y: p.y };
      api.forgetMaps('delve:old');
      api.addProp({ id: 'dur_door', kind: 'dvStairDown', x: p.x, y: p.y, title: '', text: '', scale: 0.32 });
    }
  }
  const atHome = s => s.stage === STAGE.hall && s.brought === 'kael';
  function comeBelow(api, s) {
    const sp = api.room().spawns;
    if (!s.been) {
      s.been = 1;
      api.toast(dlg('way.card'));
      api.remark('durin', dlg('way.arrive'));
      if (api.withYou('sylvara'))
        setTimeout(() => old(api) && api.remark('sylvara', dlg('way.arrive-sylvara')), 9000);
      api.save();
    }
    if (s.stage < STAGE.hall) {
      const put = (id, kind, at, scale, title) =>
        api.addProp({ id, kind, x: at[0], y: at[1], title, text: '', scale });
      for (const i of [1, 2, 3])
        if (!s.bones[i])
          put(
            'dur_bones' + i,
            'bedrolls',
            [sp['bones' + i][0], sp['bones' + i][1] + 26],
            0.36,
            dlg('camp.bones-title')
          );
      put('dur_ledger', 'bookOpen', sp.ledger, 0.16, dlg('camp.ledger-title'));
    }
    put2(api, sp.tap);
    if (!(s.stage > STAGE.carry && s.brought === 'kael'))
      api.addNpc({ role: 'dur_kael', x: sp.kael[0], y: sp.kael[1], face: -1, scale: PEOPLE.dur_kael.scale });
  }
  const put2 = (api, at) =>
    api.addProp({ id: 'dur_tap', kind: 'rocks3', x: at[0], y: at[1], title: '', text: '', scale: 0.3 });

  function journal(api) {
    const s = api.quest('durin');
    if (!s || !s.started) return '';
    const c = canonOf(api),
      layer = z => 'the ' + String(c.layers[z]).replace(/^the /i, ''),
      n = nBones(q(api));
    switch (s.stage) {
      case STAGE.hold: {
        if (!s.met) return dlg('journal.hold-meet');
        if (jobs(s) === 3) return dlg('journal.verdict');
        const left = [
          !s.mug && dlg('journal.left-mug', { a: s.a.name, la: layer(s.a.z), b: s.b.name, lb: layer(s.b.z) }),
          !s.drain && dlg('journal.left-drain'),
          !s.wake && dlg('journal.left-wake', { l: layer(wakeLayer(c)) })
        ];
        return dlg('journal.hold', { left: left.filter(Boolean).join(' ') });
      }
      case STAGE.below:
        if (!ready2(api)) return dlg('journal.below-not-yet');
        return s.been ? dlg('journal.inside', { n }) : dlg('journal.below', { where: doorWhere(c) });
      case STAGE.carry:
        return dlg('journal.carry', { n });
      case STAGE.hall:
        return dlg('journal.hall');
    }
    return {
      bones: () => dlg('journal.done-bones'),
      kael: () => dlg('journal.done-kael'),
      burnt: () => dlg('journal.done-burnt')
    }[s.ending]();
  }

  // ── 🧪 Test → 📕 The Ledger of Grudges: start at any point of it (js/explore.js sets the hold up) ──
  async function jump(api, stage, brought) {
    const Q = api.quest('durin');
    for (const k in Q) delete Q[k];
    falls = {};
    api.toLearn('durin', ['rockfall', 'skin', 'stonesoul', 'rings']);
    // Welcome at Anvilmoot, with the hall open
    const B = api.quest('badgers');
    B.charge = B.charge || Date.now();
    if (window.ExploreBadgers) ExploreBadgers.name(api, 0);
    Object.assign(B.S, { hall: true, gift: true, standing: Math.max(6, B.S.standing || 0) });
    const s = q(api);
    if (stage) {
      s.started = true;
      s.stage = stage;
      const two = quarrel(canonOf(api));
      if (two) [s.a, s.b] = two;
      if (stage > STAGE.hold) s.met = s.mug = s.drain = s.wake = 1;
      if (stage > STAGE.below) Object.assign(s, { been: 1, read: 1, tunnel: 1, kael: 'talked', binding: 1 });
      if (stage > STAGE.below) s.bones = { 1: 1, 2: 1, 3: 1 };
      if (stage > STAGE.carry) s.brought = brought || 'bones';
      const c = canonOf(api);
      if (stage >= STAGE.below) s.door = { map: 'delve:' + doorLayer(c), x: null };
    }
    api.forgetMaps('delve');
    api.save();
    await prep(api);
  }
  async function toHall(api) {
    await api.go('anvilmoot', 'gate');
    await api.enterStoryDoor('hall');
  }
  function trial(api) {
    const at = (stage, map, spawn, brought) => async () => {
      await jump(api, stage, brought);
      if (map === 'hall') return toHall(api);
      await api.go(map, spawn);
    };
    say(api, dlg('jump.title'), dlg('jump.text'), [
      { label: dlg('jump.one'), fn: at(STAGE.none, 'hall') },
      { label: dlg('jump.hold'), fn: at(STAGE.hold, 'delve:0', 'gate') },
      { label: dlg('jump.two'), fn: at(STAGE.below, 'delve:old', 'start') },
      { label: dlg('jump.kael'), fn: at(STAGE.below, 'delve:old', 'before') },
      { label: dlg('jump.three'), fn: at(STAGE.hall, 'hall', null, 'bones') },
      { label: dlg('jump.three-kael'), fn: at(STAGE.hall, 'hall', null, 'kael') },
      { label: dlg('jump.close') }
    ]);
  }

  window.DurinQuest = {
    STAGE,
    BIND,
    special,
    buildMap,
    prep,
    knows,
    absent,
    title,
    sprite,
    face,
    placeholder,
    talk,
    inspect,
    thane,
    crewTalk,
    allyChoices,
    bindOf,
    onMap,
    tick,
    draw,
    journal,
    trial,
    _jump: jump,
    _q: q,
    _toHall: toHall,
    _falls: () => falls
  };
})();
