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
      return (
        'Its favourite: ' +
        ICON[k.fav] +
        ' ' +
        cap(k.fav) +
        (k.byOpposite ? ' (worked out from what sets it off)' : '') +
        '.'
      );
    if (k.out.length) return 'Not its favourite: ' + k.out.map(e => ICON[e] + ' ' + cap(e)).join(', ') + '.';
    return "You don't know its favourite element yet.";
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
        'Day ' +
          Math.min(E().GROW_DAYS, (b.grown || 0) + 1) +
          ' of ' +
          E().GROW_DAYS +
          '. ' +
          cap(b.name) +
          ' ' +
          E().trustWord(b.trust) +
          ' (trust ' +
          b.trust +
          ').'
      );
      out.push(
        'Today: fed ' +
          mark(c.fed) +
          '  watered ' +
          mark(c.watered) +
          '  mucked out ' +
          mark(c.mucked) +
          (b.spine
            ? '  with you (its mother is on the Spine)'
            : '  with ' + (mum ? mum.name : 'its mother')) +
          ' ' +
          mark(c.withMum) +
          '  your time ' +
          mmss(c.sit) +
          ' / ' +
          mmss(c.sitWant) +
          (c.sit >= c.sitWant ? ' ✓' : '')
      );
      if (c.sit < c.sitWant) out.push("Stand by its stall a while: your time counts while you're near.");
      if (b.debt) out.push('It missed you: it wants longer with you today.');
      if (b.sick) out.push('It is sick: off its worms and shivering.');
    } else {
      out.push(cap(b.name) + ' ' + E().trustWord(b.trust) + ' (trust ' + b.trust + ').');
      if (b.trust < E().LEAD_TRUST)
        out.push(
          "It won't be led until it trusts you more: stand by it a while, or find the element that settles it."
        );
      const cubs = E().cubsOf(S, b);
      if (cubs.length) out.push('Her cubs: ' + cubs.map(c => c.name).join(', ') + '.');
      const pr = S.pairs[b.stall];
      if (pr && (pr.sow === b.id || pr.boar === b.id)) {
        const left = Math.max(1, Math.ceil(E().BREED_GAME_H - (S.gm - pr.at) / 60));
        out.push('Courting: a litter in about ' + left + ' hour' + (left === 1 ? '' : 's') + '.');
      }
    }
    out.push(favLine(b));
    out.push('Its line makes ' + E().USE[b.pattern] + '.');
    return out.join('\n');
  }
  function carrying(S) {
    const c = S.carry,
      t = [];
    if (c.worms) t.push('worms for ' + c.worms);
    if (c.water) t.push('water for ' + c.water);
    return t.length ? 'You carry ' + t.join(' and ') + '.' : 'Your buckets are empty.';
  }
  function badgerTalk(n, api, msg) {
    const q = Q(api);
    if (HERD[n.role]) {
      return api.dialog(
        title(n, api),
        HERD[n.role].pattern === 'smoke'
          ? 'A grown Bluesmoke in a war harness, lean and quick, ears always turning. It looks through you at the gate, where the riders come from.'
          : 'A broad Whitesoot with a collar worn shiny by the ore-cart traces. It leans on the fence until the fence complains, and lets you scratch the stripe on its nose.',
        []
      );
    }
    const b = badgerOf(api, n.role);
    if (!b) return;
    const S = state(api);
    if (!q.charge) {
      return api.dialog(
        title(n, api),
        "One of the cub stalls' badgers. It eyes you over the half-door. The Badgermaster decides who handles them: she's by her lodge.\n\n" +
          favLine(b)
      );
    }
    if (b.wild) return wildTalk(n, api, b);
    const again = m => badgerTalk(n, api, m);
    const ch = [];
    if (b.cub) {
      const c = E().careToday(S, b);
      if (!c.fed) ch.push({ label: '🪱 Feed', fn: () => again(E().feed(S, b)) });
      if (!c.watered) ch.push({ label: '💧 Water', fn: () => again(E().water(S, b)) });
      if (!c.mucked) ch.push({ label: '🧹 Muck out', fn: () => again(E().muck(S, b)) });
      if (b.sick)
        ch.push({
          label: '🧪 Give a potion (' + api.potions() + ')',
          disabled: !api.potions(),
          fn: () => {
            api.addPotions(-1);
            again(E().dose(S, b));
          }
        });
    }
    ch.push({ label: '✨ Cast a spell here', fn: () => castMenu(n, api, b) });
    ch.push({ label: b.cub ? '🐾 Carry to…' : '🐾 Lead to…', fn: () => leadMenu(n, api, b) });
    ch.push({ label: 'Leave' });
    api.dialog(title(n, api), (msg ? msg + '\n\n' : '') + card(api, b) + '\n' + carrying(S), ch);
  }
  // ── a wild cub: calm it on the battlescape (js/game.js, BADGER_CALM) ──
  function wildTalk(n, api, b) {
    const S = state(api);
    api.dialog(
      title(n, api) + ' (loose!)',
      cap(b.name) +
        ' has broken out and is tearing up the paddock, hackles up, snapping at anyone who comes near. ' +
        'Calm it before the day is out, or the grooms will net it, and it will trust nobody.\n\n' +
        "Don't hit it: that only makes it angrier. Its favourite element soothes it, any other a little, and its " +
        "favourite's opposite sets it off. A skin will take its blows.\n\n" +
        favLine(b),
      [{ label: '🌿 Calm it', fn: () => calmFight(n, api, b) }, { label: 'Leave it' }]
    );
  }
  async function calmFight(n, api, b) {
    const S = state(api);
    if (api.tired())
      return api.dialog(
        title(n, api),
        "You're too tired to cast, and fists won't calm a badger. Sleep first (the grooms will net it at dawn)."
      );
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
        win: cap(b.name) + ' sinks down in the straw, sighing, and lets you scratch its stripe.',
        loseTitle: 'Mauled',
        lose: cap(b.name) + ' bowls you over and bolts back round the paddock. The grooms help you up.'
      },
      onWin: () => {
        learnt();
        const line = E().calmWild(S, b);
        sync(api);
        api.toast(line);
      },
      onLose: () => {
        learnt();
        api.toast(cap(b.name) + ' is still loose. Try again before the day is out.');
      }
    });
  }
  function castMenu(n, api, b) {
    const S = state(api);
    if (api.tired()) return api.dialog(title(n, api), 'You are too tired to cast. Sleep first.');
    const m = api.magic(),
      els = (m ? m.elems : api.elems).filter(e => ICON[e]);
    if (!els.length)
      return api.dialog(
        title(n, api),
        "You don't know any elements to cast yet. The University teaches them."
      );
    const ch = els.map(e => ({
      label: ICON[e] + ' ' + cap(e),
      fn: () => {
        const r = E().cast(S, b.stall, e);
        if (r.riled.length) api.toast(r.riled.map(x => x.name).join(' and ') + ' set off!');
        badgerTalk(
          n,
          api,
          'You cast a little ' + e + ' magic by stall ' + (b.stall + 1) + '.\n' + r.lines.join('\n')
        );
      }
    }));
    ch.push({ label: 'Back', fn: () => badgerTalk(n, api) });
    api.dialog(
      title(n, api),
      'Which element? Every badger in stall ' +
        (b.stall + 1) +
        ' will see it: its favourite settles a badger, and the opposite of its favourite sets it off.',
      ch
    );
  }
  function leadMenu(n, api, b) {
    const S = state(api);
    const ch = [];
    for (let i = 0; i < E().STALLS; i++) {
      if (i === b.stall) continue;
      const here = E().inStall(S, i);
      ch.push({
        label: 'Stall ' + (i + 1) + ' (' + (here.length ? here.map(x => x.name).join(', ') : 'empty') + ')',
        fn: () => {
          const line = E().lead(S, b, i);
          sync(api);
          badgerTalk(n, api, line);
        }
      });
    }
    ch.push({ label: 'Back', fn: () => badgerTalk(n, api) });
    api.dialog(
      title(n, api),
      b.cub
        ? b.spine
          ? 'Where to? It has no mother here: it follows you.'
          : 'Where to? A cub wants its mother.'
        : 'Where to? ' +
            (E().cubsOf(S, b).length ? 'Her cubs come with her. ' : '') +
            'A boar and a sow sharing a stall for a day make a litter.',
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
    if (sick) return '"' + sick.name + ' is poorly. Potion. Now, not after supper."';
    for (let i = 0; i < E().STALLS; i++) {
      const here = E().inStall(S, i);
      for (const a of here)
        for (const b of here)
          if (a !== b && E().opposite(a.fav) === b.fav)
            return (
              '"' +
              a.name +
              ' and ' +
              b.name +
              " don't settle together. What calms one riles the other. I'd not cast anything in stall " +
              (i + 1) +
              ' till they\'re apart."'
            );
    }
    const apart = cubs.find(c => {
      const m = E().byId(S, c.mother);
      return m && !m.gone && m.stall !== c.stall;
    });
    if (apart) return '"' + apart.name + ' is crying for its mother. Cubs stay with their mother. Always."';
    const hungry = cubs.find(c => !E().careToday(S, c).fed);
    if (hungry && !S.carry.worms)
      return '"The cubs want their worms. Bucket by the worm shed; the beds are full of them."';
    if (!cubs.length && !Object.keys(S.pairs).length && !S.reared.length)
      return '"Get a boar in with a sow. A day together and you\'ll have cubs. Mind, a boar won\'t be led by a stranger: stand with him a while, or find the element that settles him."';
    const odd = live.find(b => !E().favKnown(b).fav);
    if (odd) {
      const f = E().breedFav(odd.colour, odd.pattern);
      return (
        '"' +
        E().coatOf(odd) +
        's mostly take to ' +
        f +
        '. Mostly. ' +
        odd.name +
        ' may not have read the book."'
      );
    }
    return '"They\'re doing well. Don\'t let it go to your head."';
  }
  function masterTalk(n, api) {
    const q = Q(api),
      S = state(api);
    const T0 = 'The Badgermaster (Ambare Ghrain)';
    if (!q.charge) {
      return api.dialog(
        T0,
        (q.met
          ? '"Back again. Still a wizard, I see."'
          : api.quest('torvi').badgers
            ? 'A grey-haired dwarf woman with a goad in one hand and a bucket of something moving in the other. "Torvi\'s wizard? He wrote. Said you looked like you\'d last a week." She lifts the bucket. "Worms. Don\'t look so sorry for them."'
            : 'A grey-haired dwarf woman with a goad in one hand and a bucket of something moving in the other. "Worms. Don\'t look so sorry for them."') +
          "\n\n\"Our herd-wizard went down to the valley for her knees, and I've cubs to rear and nobody who can tell a badger's favourite element without getting bitten finding out. You've the look of a wizard who'd last a week.\"\n\n\"Four in the cub stalls: two boars, two sows. Pair one of each, see the litter through its first week, and I'll pay for every badger that comes out steady. Feed, water, muck out, keep them with their mother, and spend time with them. Every day. They remember.\"",
        [
          {
            label: "🦡 I'll rear them",
            fn: () => {
              q.met = q.charge = true;
              sync(api);
              api.save();
              api.dialog(
                T0,
                '"Good. Worms from the beds by the worm shed, water from the trough, the fork\'s by the muck heap. The slates on the stalls are yours now."\n\n' +
                  stallList(S)
              );
            }
          },
          { label: 'Not now', fn: () => (q.met = true) }
        ]
      );
    }
    const owed = S.owed || 0;
    let pre = '';
    if (owed) {
      api.addMoney(Money.s(E().payOut(S)));
      pre =
        '"For the badgers you\'ve reared." She counts ' +
        Money.say(Money.s(owed)) +
        ' into your hand. "Don\'t spend it on worms."\n\n';
    }
    api.dialog(T0, pre + advice(api), [
      {
        label: '📋 The stalls',
        fn: () => api.dialog(T0, stallList(S), [{ label: 'Back', fn: () => masterTalk(n, api) }])
      },
      {
        label: '🛏 Sleep in the lodge loft',
        fn: () => {
          api.sleep(1);
          api.toast(
            "You sleep in the loft over the lodge, among the badgers' harness and the smell of worms."
          );
        }
      },
      { label: 'Bye' }
    ]);
  }

  // ── things on the map: buckets, the stalls' slates, the herd book ──
  function inspect(o, api) {
    if (o.lore && /^hall:/.test(o.lore)) return hallInspect(o, api);
    if (o.lore === 'gate' && api.mapId() === MAP_ID && hallOpen(api)) {
      api.dialog(
        'The Great Gate',
        "Two stone dwarves taller than a house lean on their hammers either side of the bronze-bound door, and for you it stands open a crack: enough for a guest, not enough for a cart. The warden on the step nods you through. Beyond, the Thane's hall, and past it the halls that go down a mile, which are still not for you."
      );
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
          label: worms ? '🪣 Fill a bucket with worms' : '🪣 Fill a bucket with water',
          disabled: S.carry[what] >= E().BUCKET,
          fn: () => api.toast(E().fill(S, what))
        },
        { label: 'Leave' }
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
        L[1] +
          (api.horse()
            ? "\n\nThe hold's grooms have stabled your horse with the badgers. She looks alarmed, but fed."
            : ''),
        [
          {
            label: '🛏 Sleep' + (full ? ' (8 hours)' : ' (' + hp + ' → ' + max + ' HP)'),
            disabled: full && !api.sleepy(),
            fn: () => {
              api.feedHorse();
              const t = api.sleep(1);
              api.toast(
                'You sleep under the mountain. Somewhere below, all night, a hammer keeps time. You wake at ' +
                  t +
                  '.'
              );
            }
          },
          { label: 'Leave' }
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
              ? '🍖 You have eaten today'
              : '🍺 You have had your horn today'
            : (feast ? '🍖 Sit and eat' : '🍺 Draw a horn') + (hale ? ' (you are hale)' : ' (+' + n + ' HP)'),
          disabled: done || hale,
          fn: () => {
            q[key] = today();
            api.heal(n);
            api.passTime(feast ? HALL.mins : 10);
            api.save();
            api.toast(
              feast
                ? 'A dwarf you have never met passes you the bread without being asked, and another the cheese. Nobody talks while they eat. It is very good.'
                : 'Stone, smoke, and something like a bell a long way off. A dwarf at the table watches you drink it, and nods.'
            );
          }
        },
        { label: 'Leave' }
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
      api.toast('The Great Gate swings open. The Thane will receive you in his hall.');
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
        'King Badgers: ' +
          cubs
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
            .join(', ') +
          " in Anvilmoot's cub stalls. Feed, water, muck out and sit with them every day."
      );
    else if (!S.reared.length) out.push("King Badgers: pair a boar with a sow in Anvilmoot's cub stalls.");
    if (S.reared.length)
      out.push('Reared at Anvilmoot: ' + S.reared.map(r => r.name + ' (' + r.grade + ')').join(', ') + '.');
    if (q.charge) out.push(nameLine(S));
    return out.join(' ');
  }
  // ── Anvilmoot's good name (docs/badger-design.md, "As built (step 3)"): the Thane, Rubi and the groom ──
  function nameLine(S) {
    const nx = E().nextTier(S);
    return (
      "Anvilmoot's good name: " +
      E().tierName(S) +
      ' (' +
      (S.standing > 0 ? '+' : '') +
      (S.standing || 0) +
      ').' +
      (nx ? ' At ' + nx.at + ', ' + nx.name + '. ' + nx.opens : '')
    );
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
      T = 'The Thane (Or Khanvil)',
      E_ = E(),
      tier = E_.tierAt(S);
    if (!Q(api).charge) return false; // not rearing badgers yet: his own lines
    if (tier < E_.TIER.welcome) {
      const lines = [
        '"A wizard. At my gate. Say what you came for, and say it short."',
        tier < 0
          ? '"I hear the grooms had to net a cub of yours. A badger remembers. So does Anvilmoot."'
          : '"The hold is shut to outsiders. Rear a badger or two that the Badgermaster is proud of, and we\'ll see."'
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
        'The Thane receives you from the Founders\' Throne, which is more than he gives most dwarves. "The Badgermaster says your cubs come out steady. Anvilmoot does not forget that." A steward puts a purse of ' +
        Money.say(Money.s(gift.gold)) +
        ', and ' +
        gift.potions +
        ' potions in your hands.\n\n';
    }
    let say = '"Badger-wizard." He nods, which from him is a speech.';
    if (tier >= E_.TIER.hold) {
      say = S.spine
        ? '"The Spine cub thrives, they tell me. You brought it out of the snow on your own two feet. My grandfather\'s grandfather did the same, and we still sing about him. Badly."'
        : '"You have done more for our badgers than half my hold. So I will ask you what I ask few outsiders."\n\n"Our King Badgers came from the Greatspine, over the sea, carried down as cubs by the first riders. The line wants new blood. Rubi rides for the Spine at first light: a den the riders have watched for three years, a wild sow with a litter. She will not give a cub up kindly. Ride with Rubi."';
      ch.push({
        label: S.spine ? '🏔 Ride for the Spine again' : '🏔 Ride for the Spine',
        fn: () => spineAsk(n, api)
      });
    }
    ch.push({ label: 'Bye' });
    api.dialog(T, pre + say + '\n\n' + nameLine(S), ch);
  }
  function spineAsk(n, api) {
    const S = state(api),
      T = 'The Spine expedition',
      why = E().spineWhy(S, api.kid() ? 0 : null);
    if (why) return api.dialog(T, why);
    if (api.tired()) return api.dialog(T, '"Not like that. Sleep first: the Spine eats tired wizards."');
    api.dialog(
      T,
      "Two weeks on the road and the sea, and four days up into the Greatspine on Rubi's badger and a borrowed one, through snow to the knee. The den is under an overhang of black rock above a frozen tarn. Rubi lays a hand on your arm.\n\n\"She's in. The cubs too: listen.\" A thin chittering under the rock. \"She'll come out for us. Hide like a wall, so blades and claws are near wasted on her: magic's the thing. Every badger has its element. Hers she'll shrug off; the opposite gets under her hide, if we can find it. When she rears up and bellows, mind yourself.\"",
      [
        { label: '⚔ Face her', fn: () => spineFight(n, api) },
        { label: 'Not yet', fn: () => api.dialog(T, '"Then we go home and come back. The den will keep."') }
      ]
    );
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
        win: 'She backs into the den, bleeding and furious, and lets you take one cub. Rubi wraps it in her cloak.',
        loseTitle: 'Driven Off',
        lose: 'Rubi drags you down the scree with the sow roaring behind. "She\'ll keep. We\'ll be back."'
      },
      onWin: () => {
        const c = E().spineWon(S);
        sync(api);
        api.save();
        api.dialog(
          'Home from the Spine',
          'The cub rides home inside Rubi\'s cloak, biting everything. At Anvilmoot the Thane comes out to the pens himself to look at it.\n\n"' +
            cap(c.name) +
            ",\" says Rubi. \"Its mother's on the Spine, so it's yours. It has no mother here: your time is all it has. And it's wild-born: don't guess its favourite from the book.\"\n\nThe Badgermaster holds " +
            Money.say(Money.s(E().SPINE.gold)) +
            ' for you from the Thane.\n\n' +
            nameLine(S)
        );
      },
      onLose: () => api.toast("Driven off the Spine. The den will keep: ask the Thane when you're rested.")
    });
  }
  function riderTalk(n, api) {
    if (!Q(api).charge) return false;
    lentCheck(api);
    const S = state(api),
      T = 'Rubi Zmuid, badger rider',
      tier = E().tierAt(S);
    if (tier < E().TIER.friend)
      return api.dialog(
        T,
        '"A Badger-friend can borrow one of ours. You\'re not that yet." She jerks her chin at the cub stalls. "Rear steady ones."\n\n' +
          nameLine(S)
      );
    const ch = [];
    const with_ = api.allies().some(a => a.key === 'hold_badger');
    if (!with_)
      ch.push({
        label: '🦡 Borrow a war badger',
        fn: () => {
          if (api.allies().length >= 2)
            return api.dialog(T, '"You\'ve company enough. Send someone home and I\'ll find you one."');
          const r = E().lend(S, Date.now());
          if (r.why) return api.dialog(T, '"' + r.why + '"');
          S.lentOut = true;
          api.addAlly({ key: 'hold_badger', name: r.name });
          api.save();
          api.dialog(
            T,
            '"' +
              r.name +
              ". A Smoke: quick, loyal, bites. It'll walk with you and fight beside you, and it'll go for anything that goes for you. Bring it back alive.\""
          );
        }
      });
    ch.push({ label: 'Bye' });
    api.dialog(
      T,
      (with_
        ? '"How\'s my badger? Feeding it? It eats worms, not wizards. Mostly."'
        : '"Badger-friend." She grins. "The riders heard. You can have one of ours to walk with, if you\'ll look after it."') +
        '\n\n' +
        nameLine(S),
      ch
    );
  }
  function groomTalk(n, api) {
    const S = state(api),
      T = 'Kopar, a badger groom';
    if (!Q(api).charge) return false;
    api.dialog(
      T,
      (E().tierAt(S) >= E().TIER.known
        ? '"I do your stalls now, every morning. The Badgermaster said. You do the cubs, I do the muck." He looks at the heap. "Fair\'s fair."'
        : E().tierAt(S) < 0
          ? '"We had to net one of yours. Took four of us." He shows you a fresh bite.'
          : '"Rear a few steady ones and I\'ll muck out your stalls for you. Badgermaster\'s rule: we help them as help the badgers."') +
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
    if (n.role === 'am_thane') return thaneTalk(n, api);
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
