// ═══════════════════════════════════════════════════════════════════════
// KING BADGERS at Anvilmoot's pens (the rules: js/badger_engine.js; design: docs/badger-design.md).
// Step 1: rearing on the map. The Badgermaster (Ambare Ghrain) puts four badgers in your charge in the
// cub stalls; you pair a boar with a sow, and rear the litter over a real week: worms from the worm farm,
// water from the trough, mucking out, the cubs' mother in their stall and your time beside them. Casting
// a spell by a stall tells you what its badgers make of that element (their secret favourite settles
// them; its opposite sets them off). Badgers are drawn as people on the map (their coats recoloured from
// the three pattern sprites at load) and talk through js/explore_folk.js like Elfhome's and Gilden's
// people (knows, title, sprite, face, talk, inspect, absent; plus prep, onMap, tick and journal).
// State: quests.badgers in the Explore save: {S (the engine's), met, charge, lc (last clock seen), hint}.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('anvilmoot'); // the words: dialogue/anvilmoot.md
  const E = () => window.BadgerEngine;
  const T = 64;
  const MAP_ID = 'anvilmoot';
  // the cub stalls (tools/mapgen/anvilmoot.js: stalls at these x, their pens in rows 34-35)
  const STALL_X = [5, 7.9, 10.8, 13.7].map(v => v * T);
  // where up to four badgers stand in a stall's pen: [dx in tiles, feet y in tiles, faces left]
  const SLOTS = [
    [-0.45, 34.35, false], // the grown badgers at the back
    [0.45, 34.05, true],
    [0.45, 34.95, true], // cubs in front, where you can see them
    [-0.4, 34.95, false]
  ];
  // the hold's own working badgers, out in the paddock (not yours to rear)
  const HERD = {
    bdg_herd1: {
      x: 7.4 * T,
      y: 27.3 * T,
      colour: 'grey',
      pattern: 'smoke',
      flip: true,
      name: 'a war badger'
    },
    bdg_herd2: {
      x: 11.8 * T,
      y: 26.7 * T,
      colour: 'white',
      pattern: 'soot',
      flip: false,
      name: 'a work badger'
    }
  };
  const SIT_R = 2.8 * T; // stand this close to a badger and your time counts for it
  const REL = { soot: 1, smoke: 0.921, tinder: 0.981, cub: 0.729 }; // sprites/badgers/badgers.json
  const ADULT_H = 0.82; // a grown badger's height against a wizard's (drawNpc's scale)
  const ICON = {
    fire: '🔥',
    air: '🌪',
    lightning: '⚡',
    arcane: '✨',
    water: '💧',
    earth: '🪨',
    ice: '❄',
    dark: '🌑'
  };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  const Q = api => api.quest('badgers');
  function state(api) {
    const q = Q(api);
    if (!q.S) q.S = E().create(Math.floor(Math.random() * 1e9) + 1, Date.now());
    return q.S;
  }
  const roleOf = b => 'bdg_' + b.id;
  const badgerOf = (api, role) => {
    const q = Q(api);
    return q.S && q.S.badgers.find(b => roleOf(b) === role && !b.gone);
  };

  // ── the coats: recolour the pattern sprites at load (stripe, belly, back and hair; the black-and-white
  // face mask and the claws are kept). Greys become silver (Silversoot), blue (Bluesmoke) or stay grey
  // (Greytinder); white and gold coats go cream and golden. ──
  const bases = {};
  function loadImg(src) {
    if (bases[src]) return bases[src];
    return (bases[src] = new Promise(res => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    }));
  }
  const art = {}; // key → {sprite, face}
  const artKey = (colour, pattern, cub, flip) =>
    colour + '_' + pattern + (cub ? '_cub' : '') + (flip ? '_l' : '');
  async function paint(colour, pattern, cub, flip) {
    const k = artKey(colour, pattern, cub, flip);
    if (art[k]) return art[k];
    const im = await loadImg('sprites/badgers/' + (cub ? 'cub' : pattern) + '.png');
    if (!im) return null;
    const w = im.naturalWidth,
      h = im.naturalHeight;
    // drawn at most 300 px wide: enough for the map, and the data URL stays small
    const s = Math.min(1, 300 / w),
      W = Math.round(w * s),
      H = Math.round(h * s);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H),
      p = d.data;
    for (let y = 0; y < H; y++)
      for (let i = 0; i < W; i++) {
        const o = (y * W + i) * 4;
        if (!p[o + 3]) continue;
        const r = p[o],
          g = p[o + 1],
          b = p[o + 2],
          lum = (r + g + b) / 3;
        if (i > 0.6 * W && y < (cub ? 0.6 : 0.55) * H && (lum < 60 || lum > 195)) continue; // the face mask
        if (y > 0.8 * H && lum > 165) continue; // claws
        const t = lum / 255;
        let nr = r,
          ng = g,
          nb = b;
        if (colour === 'white') {
          const L = 70 + t * 185;
          nr = L + 6;
          ng = L + 3;
          nb = L - 6;
        } else if (colour === 'gold') {
          if (t > 0.75) {
            nr = lum * 1.15 + 20;
            ng = lum * 1.05;
            nb = lum * 0.75;
          } else {
            nr = lum * 1.3 + 10;
            ng = lum * 1.02 + 4;
            nb = lum * 0.5;
          }
        } else if (pattern === 'soot') {
          const L = 35 + 0.88 * lum;
          nr = L * 0.94;
          ng = L;
          nb = L * 1.1;
        } else if (pattern === 'smoke') {
          nr = lum * 0.75;
          ng = lum * 0.92;
          nb = lum * 1.25;
        }
        p[o] = Math.min(255, nr);
        p[o + 1] = Math.min(255, ng);
        p[o + 2] = Math.min(255, nb);
      }
    x.putImageData(d, 0, 0);
    // its face: the head, top right, in a square
    const f = document.createElement('canvas');
    f.width = f.height = 128;
    const fs = H * (cub ? 0.5 : 0.42);
    f.getContext('2d').drawImage(c, W - fs * 1.15, H * 0.03, fs, fs, 0, 0, 128, 128);
    let sprite = c;
    if (flip) {
      sprite = document.createElement('canvas');
      sprite.width = W;
      sprite.height = H;
      const fx = sprite.getContext('2d');
      fx.translate(W, 0);
      fx.scale(-1, 1);
      fx.drawImage(c, 0, 0);
    }
    return (art[k] = { sprite: sprite.toDataURL(), face: f.toDataURL('image/jpeg', 0.85) });
  }

  // ── where each badger stands ──
  // a wild cub runs loose in the paddock (the gap between the hold's two badgers)
  const WILD_AT = { x: 9.6 * T, y: 28.4 * T };
  function slotOf(S, b) {
    if (b.wild) return { x: WILD_AT.x, y: WILD_AT.y, left: false };
    const all = E().inStall(S, b.stall),
      here = all.filter(x => !x.cub).concat(all.filter(x => x.cub));
    const k = Math.max(0, here.indexOf(b)) % SLOTS.length;
    const [dx, y, left] = SLOTS[k];
    return { x: STALL_X[b.stall] + dx * T, y: y * T, left };
  }
  function scaleOf(b) {
    if (!b.cub) return ADULT_H * REL[b.pattern];
    return ADULT_H * REL.cub * (0.55 + (0.42 * Math.min(b.grown || 0, E().GROW_DAYS)) / E().GROW_DAYS);
  }
  // put the badgers on the map as people (new cubs, moved badgers, grown ones gone)
  let syncing = false;
  async function sync(api) {
    if (api.mapId() !== MAP_ID || api.interior() || syncing) return;
    syncing = true;
    try {
      const S = state(api);
      const live = E().mine(S);
      await Promise.all([
        ...live.map(b => paint(b.colour, b.pattern, b.cub, slotOf(S, b).left)),
        ...Object.values(HERD).map(h => paint(h.colour, h.pattern, false, h.flip))
      ]);
      if (api.mapId() !== MAP_ID) return;
      for (const b of S.badgers) if (b.gone) api.dropNpc(roleOf(b));
      for (const b of live) {
        const at = slotOf(S, b);
        b._art = artKey(b.colour, b.pattern, b.cub, at.left);
        api.addNpc({ role: roleOf(b), x: at.x, y: at.y, scale: scaleOf(b) });
        api.moveNpc(roleOf(b), at.x, at.y, scaleOf(b));
      }
      for (const [role, h] of Object.entries(HERD))
        api.addNpc({ role, x: h.x, y: h.y, scale: ADULT_H * REL[h.pattern] });
    } finally {
      syncing = false;
    }
  }

  // ── js/explore_folk.js's questions ──
  function knows(role) {
    return /^bdg_/.test(role);
  }
  function title(n, api) {
    if (HERD[n.role]) return 'A King Badger (' + HERD[n.role].name + ')';
    const b = badgerOf(api, n.role);
    if (!b) return 'A King Badger';
    return b.name + ', ' + (b.cub ? 'a ' + E().coatOf(b) + ' cub' : 'a ' + E().coatOf(b) + ' ' + b.sex);
  }
  function artOf(n, api) {
    if (HERD[n.role]) {
      const h = HERD[n.role];
      return art[artKey(h.colour, h.pattern, false, h.flip)];
    }
    const b = badgerOf(api, n.role);
    return b && art[b._art];
  }
  const sprite = (n, api) => (artOf(n, api) || {}).sprite || null;
  const face = (n, api) => (artOf(n, api) || {}).face || null;
  const absent = (n, api) => !HERD[n.role] && !badgerOf(api, n.role);
  const placeholder = () => false;

  // ── a badger's card ──
  function favLine(b) {
    const k = E().favKnown(b);
    if (k.fav)
      return dlg('favLine.its-favourite', {
        icon: ICON[k.fav],
        Fav: cap(k.fav),
        either: k.byOpposite ? ' ' + dlg('favLine.worked-out-from-what-sets') : ''
      });
    if (k.out.length)
      return dlg('favLine.not-its-favourite', { out: k.out.map(e => ICON[e] + ' ' + cap(e)).join(', ') });
    return dlg('favLine.you-dont-know-its-favourite');
  }
  const mark = ok => (ok ? '✓' : '✗');
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function card(api, b) {
    const S = state(api),
      out = [];
    if (b.cub) {
      const c = E().careToday(S, b),
        mum = E().byId(S, b.mother);
      out.push(
        dlg('card.day-of-trust', {
          grow_days: Math.min(E().GROW_DAYS, (b.grown || 0) + 1),
          grow_days2: E().GROW_DAYS,
          B: cap(b.name),
          trustWord: E().trustWord(b.trust),
          trust: b.trust
        })
      );
      out.push(
        dlg('card.today-fed-watered-mucked-out', {
          mark: mark(c.fed),
          mark2: mark(c.watered),
          mark3: mark(c.mucked),
          either: b.spine
            ? '  ' + dlg('card.with-you-its-mother-is')
            : '  with ' + (mum ? mum.name : dlg('card.its-mother')),
          mark4: mark(c.withMum),
          mmss: mmss(c.sit),
          mmss2: mmss(c.sitWant),
          either2: c.sit >= c.sitWant ? ' ✓' : ''
        })
      );
      if (c.sit < c.sitWant) out.push(dlg('card.stand-by-its-stall-a'));
      if (b.debt) out.push(dlg('card.it-missed-you-it-wants'));
      if (b.sick) out.push(dlg('card.it-is-sick-off-its'));
    } else {
      out.push(cap(b.name) + ' ' + E().trustWord(b.trust) + ' (trust ' + b.trust + ').');
      if (b.trust < E().LEAD_TRUST) out.push(dlg('card.it-wont-be-led-until'));
      const cubs = E().cubsOf(S, b);
      if (cubs.length) out.push(dlg('card.her-cubs', { cubs: cubs.map(c => c.name).join(', ') }));
      const pr = S.pairs[b.stall];
      if (pr && (pr.sow === b.id || pr.boar === b.id)) {
        const left = Math.max(1, Math.ceil(E().BREED_GAME_H - (S.gm - pr.at) / 60));
        out.push(dlg('card.courting-a-litter-in-about', { left, s: left === 1 ? '' : 's' }));
      }
    }
    out.push(favLine(b));
    out.push(dlg('card.its-line-makes', { use: E().USE[b.pattern] }));
    return out.join('\n');
  }
  function carrying(S) {
    const c = S.carry,
      t = [];
    if (c.worms) t.push('worms for ' + c.worms);
    if (c.water) t.push('water for ' + c.water);
    return t.length
      ? dlg('carrying.you-carry', { t: t.join(' and ') })
      : dlg('carrying.your-buckets-are-empty');
  }
  function badgerTalk(n, api, msg) {
    const q = Q(api);
    if (HERD[n.role]) {
      return api.dialog(
        title(n, api),
        HERD[n.role].pattern === 'smoke'
          ? dlg('badgerTalk.a-grown-bluesmoke-in-a')
          : dlg('badgerTalk.a-broad-whitesoot-with-a'),
        []
      );
    }
    const b = badgerOf(api, n.role);
    if (!b) return;
    const S = state(api);
    if (!q.charge) {
      return api.dialog(title(n, api), dlg('badgerTalk.one-of-the-cub-stalls', { favLine: favLine(b) }));
    }
    if (b.wild) return wildTalk(n, api, b);
    const again = m => badgerTalk(n, api, m);
    const ch = [];
    if (b.cub) {
      const c = E().careToday(S, b);
      if (!c.fed) ch.push({ label: dlg('badgerTalk.feed'), fn: () => again(E().feed(S, b)) });
      if (!c.watered) ch.push({ label: dlg('badgerTalk.water'), fn: () => again(E().water(S, b)) });
      if (!c.mucked) ch.push({ label: dlg('badgerTalk.muck-out'), fn: () => again(E().muck(S, b)) });
      if (b.sick)
        ch.push({
          label: dlg('badgerTalk.give-a-potion', { potions: api.potions() }),
          disabled: !api.potions(),
          fn: () => {
            api.addPotions(-1);
            again(E().dose(S, b));
          }
        });
    }
    ch.push({ label: dlg('badgerTalk.cast-a-spell-here'), fn: () => castMenu(n, api, b) });
    ch.push({
      label: b.cub ? dlg('badgerTalk.carry-to') : dlg('badgerTalk.lead-to'),
      fn: () => leadMenu(n, api, b)
    });
    ch.push({ label: dlg('badgerTalk.leave') });
    api.dialog(title(n, api), (msg ? msg + '\n\n' : '') + card(api, b) + '\n' + carrying(S), ch);
  }
  // ── a wild cub: calm it on the battlescape (js/duel/fighters/creatures.js, BADGER_CALM) ──
  function wildTalk(n, api, b) {
    const S = state(api);
    api.dialog(
      title(n, api) + ' (loose!)',
      dlg('wildTalk.has-broken-out-and-is', { B: cap(b.name), favLine: favLine(b) }),
      [
        { label: dlg('wildTalk.calm-it'), fn: () => calmFight(n, api, b) },
        { label: dlg('wildTalk.leave-it') }
      ]
    );
  }
  async function calmFight(n, api, b) {
    const S = state(api);
    if (api.tired()) return api.dialog(title(n, api), dlg('calmFight.youre-too-tired-to-cast'));
    const pic = await paint(b.colour, b.pattern, b.cub, false);
    const calm = { fav: b.fav, seen: {} };
    const learnt = () => Object.assign(b.seen, calm.seen);
    api.battle({
      foes: [
        {
          key: b.cub ? 'badger_cub' : 'king_badger',
          name: b.name,
          sprite: pic.sprite,
          face: pic.face,
          spriteHeight: b.cub ? 0.32 + (0.12 * Math.min(b.grown || 0, E().GROW_DAYS)) / E().GROW_DAYS : 0.6
        }
      ],
      calm,
      arena: 'anvilmoot',
      text: {
        winTitle: 'Calmed',
        win: dlg('calmFight.sinks-down-in-the-straw', { B: cap(b.name) }),
        loseTitle: 'Mauled',
        lose: dlg('calmFight.bowls-you-over-and-bolts', { B: cap(b.name) })
      },
      onWin: () => {
        learnt();
        const line = E().calmWild(S, b);
        sync(api);
        api.toast(line);
      },
      onLose: () => {
        learnt();
        api.toast(dlg('calmFight.is-still-loose-try-again', { B: cap(b.name) }));
      }
    });
  }
  function castMenu(n, api, b) {
    const S = state(api);
    if (api.tired()) return api.dialog(title(n, api), dlg('castMenu.you-are-too-tired-to'));
    const m = api.magic(),
      els = (m ? m.elems : api.elems).filter(e => ICON[e]);
    if (!els.length) return api.dialog(title(n, api), dlg('castMenu.you-dont-know-any-elements'));
    const ch = els.map(e => ({
      label: ICON[e] + ' ' + cap(e),
      fn: () => {
        const r = E().cast(S, b.stall, e);
        if (r.riled.length)
          api.toast(dlg('castMenu.set-off', { riled: r.riled.map(x => x.name).join(' and ') }));
        badgerTalk(
          n,
          api,
          dlg('castMenu.you-cast-a-little-magic', { e, stall: b.stall + 1, lines: r.lines.join('\n') })
        );
      }
    }));
    ch.push({ label: dlg('castMenu.back'), fn: () => badgerTalk(n, api) });
    api.dialog(title(n, api), dlg('castMenu.which-element-every-badger-in', { stall: b.stall + 1 }), ch);
  }
  function leadMenu(n, api, b) {
    const S = state(api);
    const ch = [];
    for (let i = 0; i < E().STALLS; i++) {
      if (i === b.stall) continue;
      const here = E().inStall(S, i);
      ch.push({
        label: dlg('leadMenu.stall', {
          i: i + 1,
          empty: here.length ? here.map(x => x.name).join(', ') : dlg('leadMenu.empty')
        }),
        fn: () => {
          const line = E().lead(S, b, i);
          sync(api);
          badgerTalk(n, api, line);
        }
      });
    }
    ch.push({ label: dlg('leadMenu.back'), fn: () => badgerTalk(n, api) });
    api.dialog(
      title(n, api),
      b.cub
        ? b.spine
          ? dlg('leadMenu.where-to-it-has-no')
          : dlg('leadMenu.where-to-a-cub-wants')
        : dlg('leadMenu.where-to-a-boar-and', {
            either: E().cubsOf(S, b).length ? dlg('leadMenu.her-cubs-come-with-her') + ' ' : ''
          }),
      ch
    );
  }

  // ── the Badgermaster ──
  function stallList(S) {
    const out = [];
    for (let i = 0; i < E().STALLS; i++) {
      const here = E().inStall(S, i);
      out.push(
        'Stall ' +
          (i + 1) +
          ': ' +
          (here.length
            ? here.map(b => b.name + ' (' + (b.cub ? 'cub' : E().coatOf(b) + ' ' + b.sex) + ')').join(', ')
            : 'empty')
      );
    }
    return out.join('\n');
  }
  // what she sees: one piece of advice, the most pressing first (she never does the work for you)
  function advice(api) {
    const S = state(api),
      live = E().mine(S),
      cubs = live.filter(b => b.cub);
    const sick = cubs.find(c => c.sick);
    if (sick) return dlg('advice.is-poorly-potion-now-not', { sick: sick.name });
    for (let i = 0; i < E().STALLS; i++) {
      const here = E().inStall(S, i);
      for (const a of here)
        for (const b of here)
          if (a !== b && E().opposite(a.fav) === b.fav)
            return dlg('advice.and-dont-settle-together-what', { companion: a.name, b: b.name, i: i + 1 });
    }
    const apart = cubs.find(c => {
      const m = E().byId(S, c.mother);
      return m && !m.gone && m.stall !== c.stall;
    });
    if (apart) return dlg('advice.is-crying-for-its-mother', { apart: apart.name });
    const hungry = cubs.find(c => !E().careToday(S, c).fed);
    if (hungry && !S.carry.worms) return dlg('advice.the-cubs-want-their-worms');
    if (!cubs.length && !Object.keys(S.pairs).length && !S.reared.length)
      return dlg('advice.get-a-boar-in-with');
    const odd = live.find(b => !E().favKnown(b).fav);
    if (odd) {
      const f = E().breedFav(odd.colour, odd.pattern);
      return dlg('advice.s-mostly-take-to-mostly', { coatOf: E().coatOf(odd), f, odd: odd.name });
    }
    return dlg('advice.theyre-doing-well-dont-let');
  }
  function masterTalk(n, api) {
    const q = Q(api),
      S = state(api);
    const T0 = dlg('masterTalk.the-badgermaster-ambare-ghrain');
    if (!q.charge) {
      return api.dialog(
        T0,
        dlg('masterTalk.our-herd-wizard-went-down', {
          either: q.met
            ? dlg('masterTalk.back-again-still-a-wizard')
            : dlg('masterTalk.a-grey-haired-dwarf-woman')
        }),
        [
          {
            label: dlg('masterTalk.ill-rear-them'),
            fn: () => {
              q.met = q.charge = true;
              sync(api);
              api.save();
              api.dialog(T0, dlg('masterTalk.good-worms-from-the-beds', { stallList: stallList(S) }));
            }
          },
          { label: dlg('masterTalk.not-now'), fn: () => (q.met = true) }
        ]
      );
    }
    const owed = S.owed || 0;
    let pre = '';
    if (owed) {
      api.addMoney(Money.s(E().payOut(S)));
      pre = dlg('masterTalk.for-the-badgers-youve-reared', { owed: Money.say(Money.s(owed)) }) + '\n\n';
    }
    api.dialog(T0, pre + advice(api), [
      {
        label: dlg('masterTalk.the-stalls'),
        fn: () =>
          api.dialog(T0, stallList(S), [{ label: dlg('masterTalk.back'), fn: () => masterTalk(n, api) }])
      },
      {
        label: dlg('masterTalk.sleep-in-the-lodge-loft'),
        fn: () => {
          api.sleep(1);
          api.toast(dlg('masterTalk.you-sleep-in-the-loft'));
        }
      },
      // one you reared to Steady can be yours for good (js/explore_fighters.js)
      ...(window.ExploreFighters ? ExploreFighters.badgerChoices(api, S, T0, () => masterTalk(n, api)) : []),
      { label: dlg('masterTalk.bye') }
    ]);
  }

  // ── things on the map: buckets, the stalls' slates, the herd book ──
  function inspect(o, api) {
    if (o.lore && /^hall:/.test(o.lore)) return hallInspect(o, api);
    if (o.lore === 'gate' && api.mapId() === MAP_ID && hallOpen(api)) {
      api.dialog('The Great Gate', dlg('inspect.two-stone-dwarves-taller-than'));
      return true;
    }
    if (api.mapId() !== MAP_ID || !o.lore) return false;
    const q = Q(api);
    if (!q.charge) return false;
    const S = state(api),
      L = api.lore(o.lore) || ['', ''];
    const worms = ['wormbed', 'wormshed', 'bucket'].includes(o.lore),
      water = ['pool', 'trough'].includes(o.lore);
    if (worms || water) {
      const what = worms ? 'worms' : 'water';
      api.dialog(L[0], L[1] + '\n\n' + carrying(S), [
        {
          label: worms ? dlg('inspect.fill-a-bucket-with-worms') : dlg('inspect.fill-a-bucket-with-water'),
          disabled: S.carry[what] >= E().BUCKET,
          fn: () => api.toast(E().fill(S, what))
        },
        { label: dlg('inspect.leave') }
      ]);
      return true;
    }
    if (o.lore === 'stalls') {
      api.dialog(L[0], stallList(S));
      return true;
    }
    if (o.lore === 'records') {
      const live = E().mine(S);
      const lines = live.map(
        b =>
          b.name +
          ': ' +
          E().coatOf(b) +
          ' ' +
          (b.cub ? 'cub' : b.sex) +
          ', ' +
          E().trustWord(b.trust) +
          '. ' +
          favLine(b)
      );
      if (S.reared.length)
        lines.push(
          '\nReared: ' +
            S.reared.map(r => r.name + ' (' + r.coat + ' ' + r.sex + ', ' + r.grade + ')').join(', ') +
            '.'
        );
      api.dialog('The Herd Book', lines.join('\n'));
      return true;
    }
    return false;
  }

  // ── the Hall of the Thane (js/explore_rooms.js, type thaneHall): through the Great Gate once the hold calls you
  // Welcome. The guest alcoves are a free bed (and the hold's stable feeds your horse), the Thane's table and the
  // ale tap mend you a little once a day; everything else there is only to look at. ──
  const HALL = { feast: 0.25, ale: 0.1, mins: 40 };
  const today = () => Math.floor(Date.now() / 86400000);
  const hallOpen = api => !!(Q(api).S && Q(api).S.hall);
  // the Thane stands before his gate until it opens to you, then receives you in his hall
  function away(n, api) {
    if (n.role !== 'am_thane') return false;
    return n.hall ? !hallOpen(api) : hallOpen(api);
  }
  function openGate(api) {
    const q = Q(api);
    if (!q.S || q.S.hall || !q.charge || E().tierAt(q.S) < E().TIER.welcome) return false;
    q.S.hall = true;
    api.save();
    api.refreshDoors();
    return true;
  }
  function hallInspect(o, api) {
    const q = Q(api),
      L = api.lore(o.lore) || ['', ''];
    if (o.lore === 'hall:beds') {
      const hp = api.hp(),
        max = api.maxHp(),
        full = hp >= max;
      api.dialog(
        L[0],
        L[1] + (api.horse() ? '\n\n' + dlg('hallInspect.the-holds-grooms-have-stabled') : ''),
        [
          {
            label: dlg('hallInspect.sleep', {
              n8_hours: full ? ' ' + dlg('hallInspect.8-hours') : ' ' + dlg('hallInspect.hp', { hp, max })
            }),
            disabled: full && !api.sleepy(),
            fn: () => {
              api.feedHorse();
              const t = api.sleep(1);
              api.toast(dlg('hallInspect.you-sleep-under-the-mountain', { t }));
            }
          },
          { label: dlg('hallInspect.leave') }
        ]
      );
      return true;
    }
    if (o.lore === 'hall:feast' || o.lore === 'hall:ale') {
      const feast = o.lore === 'hall:feast',
        key = feast ? 'fed' : 'drank',
        done = q[key] === today(),
        hale = api.hp() >= api.maxHp(),
        n = Math.max(1, Math.round(api.maxHp() * (feast ? HALL.feast : HALL.ale)));
      api.dialog(L[0], L[1], [
        {
          label: done
            ? feast
              ? dlg('hallInspect.you-have-eaten-today')
              : dlg('hallInspect.you-have-had-your-horn')
            : (feast ? dlg('hallInspect.sit-and-eat') : dlg('hallInspect.draw-a-horn')) +
              (hale ? ' ' + dlg('hallInspect.you-are-hale') : ' ' + dlg('hallInspect.hp-2', { n })),
          disabled: done || hale,
          fn: () => {
            q[key] = today();
            api.heal(n);
            api.passTime(feast ? HALL.mins : 10);
            api.save();
            api.toast(
              feast
                ? dlg('hallInspect.a-dwarf-you-have-never')
                : dlg('hallInspect.stone-smoke-and-something-like')
            );
          }
        },
        { label: dlg('hallInspect.leave') }
      ]);
      return true;
    }
    return false;
  }

  // ── the clock ──
  let acc = { gm: 0, t: 0, saveT: 0 };
  function tick(api, dt) {
    const q = Q(api);
    if (!q.S) return;
    const S = q.S,
      c = api.clock();
    if (q.lc == null) q.lc = c;
    acc.gm += (c - q.lc + 1440) % 1440; // game minutes passed (breeding counts game time, sleep included)
    q.lc = c;
    if (q.charge && dt < 1 && api.mapId() === MAP_ID && !api.interior()) {
      const w = api.wizPos0();
      for (const b of E().mine(S)) {
        const at = slotOf(S, b);
        if (Math.hypot(at.x - w.x, (at.y - w.y) * 1.3) < SIT_R) {
          E().sit(S, b, dt);
          acc.saveT += dt;
        }
      }
    }
    if ((acc.t += dt) < 2) return;
    acc.t = 0;
    if (api.mapId() === MAP_ID && !api.interior() && openGate(api))
      api.toast(dlg('tick.the-great-gate-swings-open'));
    const before = S.badgers.length,
      gone = S.badgers.filter(b => b.gone).length;
    const news = E().step(S, acc.gm, Date.now());
    acc.gm = 0;
    S.news.length = 0;
    news.forEach(m => api.toast(m));
    if (news.length || S.badgers.length !== before || S.badgers.filter(b => b.gone).length !== gone) {
      sync(api);
      api.save();
    } else if (acc.saveT > 20) {
      acc.saveT = 0;
      api.save();
    }
  }

  async function prep(api) {
    const q = Q(api);
    if (q.S) E().step(q.S, 0, Date.now()); // days passed while away, before anything draws
  }
  function onMap(api) {
    if (api.mapId() !== MAP_ID) return;
    state(api);
    openGate(api); // a save from before the hall, already Welcome
    sync(api);
  }
  function journal(api) {
    const q = Q(api);
    if (!q.charge || !q.S) return '';
    const S = q.S,
      cubs = E()
        .mine(S)
        .filter(b => b.cub);
    const out = [];
    if (cubs.length)
      out.push(
        dlg('journal.king-badgers-in-anvilmoots-cub', {
          cubs: cubs
            .map(
              c =>
                c.name +
                ' (day ' +
                Math.min(E().GROW_DAYS, (c.grown || 0) + 1) +
                ' of ' +
                E().GROW_DAYS +
                (c.sick ? ', sick' : '') +
                ')'
            )
            .join(', ')
        })
      );
    else if (!S.reared.length) out.push(dlg('journal.king-badgers-pair-a-boar'));
    if (S.reared.length)
      out.push(
        dlg('journal.reared-at-anvilmoot', {
          reared: S.reared.map(r => r.name + ' (' + r.grade + ')').join(', ')
        })
      );
    if (q.charge) out.push(nameLine(S));
    return out.join(' ');
  }
  // ── Anvilmoot's good name (docs/badger-design.md, "As built (step 3)"): the Thane, Rubi and the groom ──
  function nameLine(S) {
    const nx = E().nextTier(S);
    return dlg('nameLine.anvilmoots-good-name', {
      tierName: E().tierName(S),
      either: S.standing > 0 ? '+' : '',
      standing: S.standing || 0,
      either2: nx ? ' At ' + nx.at + ', ' + nx.name + '. ' + nx.opens : ''
    });
  }
  // a lent war badger that's no longer with you (fallen, or sent home) starts Rubi's wait for the next
  function lentCheck(api) {
    const S = state(api);
    if (S.lentOut && !api.allies().some(a => a.key === 'hold_badger')) {
      S.lentOut = false;
      E().lentFell(S, Date.now());
    }
  }
  function thaneTalk(n, api) {
    const S = state(api),
      T = dlg('thaneTalk.the-thane-or-khanvil'),
      E_ = E(),
      tier = E_.tierAt(S);
    if (!Q(api).charge) return false; // not rearing badgers yet: his own lines
    if (tier < E_.TIER.welcome) {
      const lines = [
        dlg('thaneTalk.a-wizard-at-my-gate'),
        tier < 0 ? dlg('thaneTalk.i-hear-the-grooms-had') : dlg('thaneTalk.the-hold-is-shut-to')
      ];
      return api.dialog(T, lines.join('\n\n') + '\n\n' + nameLine(S));
    }
    const ch = [];
    const gift = E_.thaneGift(S);
    let pre = '';
    if (gift) {
      api.addMoney(Money.s(gift.gold));
      api.addPotions(gift.potions);
      api.save();
      pre =
        dlg('thaneTalk.the-thane-receives-you-from', {
          gold: Money.say(Money.s(gift.gold)),
          potions: gift.potions
        }) + '\n\n';
    }
    let say = dlg('thaneTalk.badger-wizard-he-nods-which');
    if (tier >= E_.TIER.hold) {
      say = S.spine ? dlg('thaneTalk.the-spine-cub-thrives-they') : dlg('thaneTalk.you-have-done-more-for');
      ch.push({
        label: S.spine ? dlg('thaneTalk.ride-for-the-spine-again') : dlg('thaneTalk.ride-for-the-spine'),
        fn: () => spineAsk(n, api)
      });
    }
    ch.push({ label: dlg('thaneTalk.bye') });
    api.dialog(T, pre + say + '\n\n' + nameLine(S), ch);
  }
  function spineAsk(n, api) {
    const S = state(api),
      T = dlg('spineAsk.the-spine-expedition'),
      why = E().spineWhy(S, api.kid() ? 0 : null);
    if (why) return api.dialog(T, why);
    if (api.tired()) return api.dialog(T, dlg('spineAsk.not-like-that-sleep-first'));
    api.dialog(T, dlg('spineAsk.two-weeks-on-the-road'), [
      { label: dlg('spineAsk.face-her'), fn: () => spineFight(n, api) },
      { label: dlg('spineAsk.not-yet'), fn: () => api.dialog(T, dlg('spineAsk.then-we-go-home-and')) }
    ]);
  }
  function spineFight(n, api) {
    const S = state(api),
      els = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'],
      fav = els[Math.floor(Math.random() * 8)];
    const real = window.Placeholders && Placeholders.real && Placeholders.real('arena_spine');
    api.battle({
      foes: [{ key: 'spine_king', name: 'The Spine Sow', fav }],
      allies: [
        {
          key: 'archer',
          name: 'Rubi Zmuid',
          sprite: 'sprites/folk/am_rider.png',
          face: 'portraits/small/am_rider.jpg',
          spriteHeight: 0.72
        },
        { key: 'hold_badger', name: 'Hearthguard' }
      ],
      arena: real ? 'spine' : 'frost',
      text: {
        winTitle: 'The Spine Sow Yields',
        win: dlg('spineFight.she-backs-into-the-den'),
        loseTitle: 'Driven Off',
        lose: dlg('spineFight.rubi-drags-you-down-the')
      },
      onWin: () => {
        const c = E().spineWon(S);
        sync(api);
        api.save();
        api.dialog(
          'Home from the Spine',
          dlg('spineFight.the-cub-rides-home-inside', {
            C: cap(c.name),
            gold: Money.say(Money.s(E().SPINE.gold)),
            nameLine: nameLine(S)
          })
        );
      },
      onLose: () => api.toast(dlg('spineFight.driven-off-the-spine-the'))
    });
  }
  function riderTalk(n, api) {
    if (!Q(api).charge) return false;
    lentCheck(api);
    const S = state(api),
      T = dlg('riderTalk.rubi-zmuid-badger-rider'),
      tier = E().tierAt(S);
    if (tier < E().TIER.friend)
      return api.dialog(T, dlg('riderTalk.a-badger-friend-can-borrow', { nameLine: nameLine(S) }));
    const ch = [];
    const with_ = api.allies().some(a => a.key === 'hold_badger');
    if (!with_)
      ch.push({
        label: dlg('riderTalk.borrow-a-war-badger'),
        fn: () => {
          if (api.partyFull()) return api.dialog(T, dlg('riderTalk.youve-company-enough-send-someone'));
          const r = E().lend(S, Date.now());
          if (r.why) return api.dialog(T, '"' + r.why + '"');
          S.lentOut = true;
          api.addAlly({ key: 'hold_badger', name: r.name });
          api.save();
          api.dialog(T, dlg('riderTalk.a-smoke-quick-loyal-bites', { r: r.name }));
        }
      });
    ch.push({ label: dlg('riderTalk.bye') });
    api.dialog(
      T,
      (with_ ? dlg('riderTalk.hows-my-badger-feeding-it') : dlg('riderTalk.badger-friend-she-grins-the')) +
        '\n\n' +
        nameLine(S),
      ch
    );
  }
  function groomTalk(n, api) {
    const S = state(api),
      T = dlg('groomTalk.kopar-a-badger-groom');
    if (!Q(api).charge) return false;
    api.dialog(
      T,
      (E().tierAt(S) >= E().TIER.known
        ? dlg('groomTalk.i-do-your-stalls-now')
        : E().tierAt(S) < 0
          ? dlg('groomTalk.we-had-to-net-one')
          : dlg('groomTalk.rear-a-few-steady-ones')) +
        '\n\n' +
        nameLine(S)
    );
    return true;
  }

  // the Badgermaster, the Thane, Rubi and Kopar talk through here (their FOLK entries keep sprite, face and title)
  const TALKERS = ['am_badgermaster', 'am_thane', 'am_rider', 'am_groom'];
  const talks = role => TALKERS.includes(role);
  function talk(n, api) {
    if (n.role === 'am_badgermaster') return masterTalk(n, api);
    if (n.role === 'am_thane') {
      // the page in the Ledger, in his hall (js/explore_durin.js); then his own talk
      if (n.hall && window.DurinQuest && DurinQuest.thane(n, api, () => thaneTalk(n, api))) return true;
      return thaneTalk(n, api);
    }
    if (n.role === 'am_rider') return riderTalk(n, api);
    if (n.role === 'am_groom') return groomTalk(n, api);
    return badgerTalk(n, api);
  }

  window.ExploreBadgers = {
    knows,
    talks,
    title,
    sprite,
    face,
    talk,
    inspect,
    absent,
    away,
    hallOpen,
    // Anvilmoot's good name, up or down (js/anvilmoot_houses.js)
    name: (api, d) => {
      const S = state(api);
      S.standing = Math.max(-5, (S.standing || 0) + d);
      return S.standing;
    },
    placeholder,
    prep,
    onMap,
    tick,
    journal,
    // for tests
    _state: api => state(api),
    _paint: paint,
    _sync: sync
  };
})();
