// ═══════════════════════════════════════════════════════════════════════
// WALKING THE MORIQUENDE (docs/companion-quests-design.md): who you meet in the walkable wood, its hex map (🗺
// while you're in it), the ways into it from Elfhome, and Olwen's Glass (the forest year replayed without
// touching the wood). The maps themselves are painted by js/wood_map.js from quests.forest.canon, the year you
// kept (ForestEngine.canon, taken at the first Wood in Song).
// Hooked into js/explore_folk.js like Elfhome's people (knows, title, sprite, face, talk, absent) and into
// js/explore/: gates (Elfhome's six ways out), onMap, tick (the deer), openMap / mapOpen / closeMap.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('wood'); // the words: dialogue/wood.md
  const W = () => window.WoodMap;
  const F = () => window.ForestEngine;
  const B = () => window.ExploreBriar;
  const Q = () => window.SylvaraQuest; // her quest, once it's begun (js/explore_sylvara.js)
  const isWood = id => /^wood:/.test(String(id || ''));
  const keyOf = id => String(id).slice(5);
  const canonOf = api => (api.quest('forest') || {}).canon || null;
  // the wood stays as it is once Sylvara's own quest has begun
  const fixed = api => !!(api.quest('sylvara') || {}).started;
  const fill = (list, words) => list.map(t => t.replace(/\{(\w+)\}/g, (x, w) => (w in words ? words[w] : x)));
  const pickBy = (list, s) => {
    let h = 7;
    for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return list[h % list.length];
  };

  // ── who's here ──
  const elf = (name, sex, fig, robe, trim, hair, skin, elem, staff, topper) => ({
    look: {
      name,
      sex,
      age: 'young',
      race: 'elf',
      fig,
      robe,
      trim,
      hair,
      skin,
      eyes: 'Green',
      elem,
      staff,
      topper
    }
  });
  const PEOPLE = {
    wood_seer: {
      title: 'A Seer',
      looks: [
        elf('Seer', 'f', 'elf_woman_4', 'Forest', 'Silver', 'Silver', 'Pale', 'air', 'Ash', ''),
        elf('Seer', 'm', 'elf_man_3', 'Teal', 'Silver', 'Brown', 'Fair', 'air', 'Driftwood', ''),
        elf('Seer', 'f', 'elf_woman_1', 'Midnight', 'Bone', 'Auburn', 'Tan', 'water', 'Silverwood', '')
      ]
    },
    wood_elf: {
      title: 'An elf of the wood',
      looks: [
        elf('Elf', 'f', 'elf_woman_6', 'Ochre', 'Jade', 'Black', 'Olive', 'earth', 'Oak', ''),
        elf('Elf', 'm', 'elf_man_1', 'Russet', 'Bone', 'Blonde', 'Fair', 'earth', 'Ash', '')
      ]
    },
    wood_talon: { title: 'A Talon', sprite: 'sprites/forest/elf_talon.png', face: 'elf_talon' },
    wood_alpha: {
      title: "The pack's alpha",
      sprite: 'sprites/forest/varg_alpha.png',
      face: 'varg_alpha',
      scale: 1.15
    },
    wood_varg: { title: 'A Varg', sprite: 'sprites/forest/varg.png', face: 'varg', scale: 1.05 },
    wood_deer: { title: 'A deer', sprite: 'sprites/forest/tok_deer.png', scale: 0.72 }
  };
  const HAMLET = { 'the Herb Garden': 'garden', 'the Shrine': 'shrine', 'the Lodge': 'lodge' };
  const knows = role => !!PEOPLE[role];
  const absent = () => false;
  function title(n) {
    const P = PEOPLE[n.role];
    return n.name ? P.title + ' (' + n.name + ')' : P.title;
  }
  // one of the painted looks, the same one every time you come by
  const lookOf = n => {
    const P = PEOPLE[n.role];
    return P.looks ? pickBy(P.looks, (n.name || n.spot || '') + 'x') : null;
  };
  function sprite(n) {
    const P = PEOPLE[n.role],
      L = lookOf(n);
    return L ? L._sprite || null : P.sprite;
  }
  function face(n) {
    const P = PEOPLE[n.role],
      L = lookOf(n);
    if (L) return L._face || null;
    return P.face ? 'portraits/small/' + P.face + '.jpg' : null;
  }
  // paint the elves a map needs, before its first draw
  async function prep(api, npcs) {
    const need = new Set((npcs || []).filter(n => knows(n.role)).map(lookOf));
    await Promise.all(
      [...need].map(async L => {
        if (!L || L._sprite) return;
        const d = await api.heroDef(L.look).catch(() => null);
        if (d) {
          L._sprite = d.sprite;
          L._face = d.face;
        }
      })
    );
    (npcs || []).forEach(n => {
      if (knows(n.role) && PEOPLE[n.role].scale) n.scale = PEOPLE[n.role].scale;
    });
  }

  // what's in the hexes round k, for whoever is on watch there
  const WAYS = {
    e: 'east',
    ne: 'north-east',
    nw: 'north-west',
    w: 'west',
    sw: 'south-west',
    se: 'south-east'
  };
  function nearby(canon, k, api) {
    const out = [];
    for (const s in W().SIDES) {
      const n = W().across(k, s),
        h = canon.hexes[n],
        way = WAYS[s];
      if (!h || n === W().HOME) continue;
      const thorns = B() && B().seen(api, n, way); // the Briar, before anything else
      if (thorns) {
        out.unshift(thorns);
        continue;
      }
      const orcs = canon.orcs.find(b => b.k === n);
      if (orcs) out.push(dlg('seer.orcs', { way, who: orcs.name }));
      else if (canon.warrens.some(b => b.k === n)) out.push(dlg('seer.warren', { way }));
      else if (canon.varg.some(b => b.k === n)) out.push(dlg('seer.varg', { way }));
      else if (h.tree != null) out.push(dlg('seer.tree', { way, who: canon.trees[h.tree].name }));
      else if (h.hamlet) out.push(dlg('seer.hamlet', { way, who: h.hamlet }));
      else if (h.burnt) out.push(dlg('seer.burnt', { way }));
      else if (h.t === 'lake') out.push(dlg('seer.lake', { way }));
    }
    return out;
  }
  function talk(n, api) {
    const canon = canonOf(api),
      k = keyOf(api.mapId());
    const say = (x, ch) => api.dialog(title(n), x, ch || []);
    if (!canon) return;
    if (n.fled && B()) return say(B().fled(n));
    if (n.role === 'wood_seer' || n.role === 'wood_talon') {
      const list = fill(
        n.role === 'wood_seer' ? dlg.list('seer.greeting') : dlg.list('seer.greeting-talon'),
        { name: n.name }
      );
      const choices = said =>
        [
          said !== 'near' && {
            label: dlg('seer.ask-near'),
            fn: () => {
              const near = nearby(canon, k, api);
              say(
                near.length ? dlg('seer.near', { near: near.join(' ') }) : dlg('seer.near-nothing'),
                choices('near')
              );
            }
          },
          said !== 'year' && {
            label: dlg('seer.ask-year'),
            fn: () =>
              say(pickBy(fill(dlg.list('seer.year'), { pts: canon.pts }), n.name + 'y'), choices('year'))
          },
          ...(Q() ? Q().seerChoices(n, api) : []),
          { label: dlg('seer.goodbye') }
        ].filter(Boolean);
      say(pickBy(list, n.name), choices());
      return;
    }
    if (n.role === 'wood_elf') {
      const L = {
        garden: dlg.list('elf.garden.lines'),
        shrine: dlg.list('elf.shrine.lines'),
        lodge: dlg.list('elf.lodge.lines')
      }[HAMLET[n.spot]];
      n.said = ((n.said == null ? -1 : n.said) + 1) % L.length;
      say(L[n.said]);
      return;
    }
    if (n.role === 'wood_alpha')
      return say(pickBy(fill(dlg.list('varg.alpha'), { n: n.pack }), k), [
        ...((Q() && Q().alphaChoices(n, api)) || []),
        { label: dlg('varg.goodbye') }
      ]);
    if (n.role === 'wood_varg')
      say(pickBy(dlg.list('varg.pack'), k + Math.round(n.x)), [{ label: dlg('varg.goodbye') }]);
  }

  // ── Elfhome's six ways into the wood: `data` is its map as loaded, its wood exits marked `wood: <side>` ──
  function gates(data, api) {
    const canon = canonOf(api);
    data._ways = data._ways || data.exits;
    data.exits = data._ways
      .map(x => {
        if (!x.wood) return x;
        const k = W().across(W().HOME, x.wood);
        if (!canon) return { ...x, label: 'Into the wood', to: 'shut' };
        const h = canon.hexes[k];
        if (!h || h.t === 'lake') return null;
        return {
          ...x,
          label: 'Into the wood, ' + WAYS[x.wood] + ': ' + W().nameOf(canon, k),
          to: { map: 'wood:' + k, spawn: W().BACK[x.wood] }
        };
      })
      .filter(Boolean);
  }
  function shutWhy(api) {
    const why = Q() && Q().shutWhy(api);
    if (why) return why;
    const S = (api.quest('forest') || {}).S;
    return !S ? dlg('ways.shut-no-year') : S.over ? dlg('ways.shut-not-song') : dlg('ways.shut-in-year');
  }

  // ── the year that was ──
  // a year has ended (js/explore/world/minigames.js forestEnd). The first in song is kept; a better one, played out in the glass
  // as a year like any other, is offered in its place until Sylvara's quest starts
  function keep(api, q, S) {
    if (!S || S.over !== 'song' || !F().canon) return false;
    if (!q.canon) {
      q.canon = F().canon(S);
      api.forgetMaps('wood');
      return true;
    }
    if (S.scenario || fixed(api)) return false;
    const c = F().canon(S);
    if (c.pts > q.canon.pts && !(q.canonOffer && q.canonOffer.pts >= c.pts)) q.canonOffer = c;
    return false;
  }

  // ── Olwen's Glass, at the Watch Table once the year is kept: true if it took the table ──
  const YEARS = ['plain', 'early', 'twin', 'dry'];
  function glass(o, api) {
    const q = api.quest('forest'),
      name = api.lore(o.lore)[0];
    if (!q.canon) return false;
    const G = q.glass || (q.glass = { best: {} });
    const open = kind => {
      if (kind) {
        G.S = null;
        G.kind = kind;
      }
      api.openForest({ glass: true });
    };
    const which = () => {
      const E = F().ENDINGS;
      const best = k => (G.best[k] ? ' (' + E[G.best[k]].name + ')' : '');
      const label = {
        plain: dlg('glass.plain', { best: best('plain') }),
        early: dlg('glass.early', { best: best('early') }),
        twin: dlg('glass.twin', { best: best('twin') }),
        dry: dlg('glass.dry', { best: best('dry') })
      };
      api.dialog(name, dlg('glass.which'), [
        ...YEARS.map(k => ({ label: label[k], fn: () => open(k) })),
        { label: dlg('glass.leave') }
      ]);
    };
    if (q.canonOffer && !fixed(api)) {
      api.dialog(name, dlg('glass.offer'), [
        {
          label: dlg('glass.take-offer'),
          fn: () => {
            q.canon = q.canonOffer;
            q.canonOffer = null;
            q.walked = {};
            q.noted = {};
            api.forgetMaps('wood');
            api.save();
            api.toast(dlg('glass.taken'));
            api.refreshExits();
          }
        },
        {
          label: dlg('glass.keep-ours'),
          fn: () => {
            q.canonOffer = null;
            api.save();
          }
        }
      ]);
      return true;
    }
    if (G.S && !G.S.over) {
      const what = {
        plain: dlg('glass.plain-what'),
        early: dlg('glass.early-what'),
        twin: dlg('glass.twin-what'),
        dry: dlg('glass.dry-what')
      };
      api.dialog(name, dlg('glass.on', { week: G.S.turn, what: what[G.kind || 'plain'] }), [
        { label: dlg('glass.carry-on'), fn: () => open() },
        { label: dlg('glass.look'), fn: which },
        { label: dlg('glass.leave') }
      ]);
      return true;
    }
    api.dialog(name, dlg('glass.intro'), [
      { label: dlg('glass.look'), fn: which },
      { label: dlg('glass.leave') }
    ]);
    return true;
  }
  // a year in the glass has ended: remember the best of each kind, pay nothing
  const RANK = ['fallen', 'scarred', 'endures', 'song'];
  function glassEnd(api, S, sc) {
    const q = api.quest('forest'),
      G = q.glass,
      k = G.kind || 'plain';
    if (RANK.indexOf(sc.ending) > RANK.indexOf(G.best[k])) G.best[k] = sc.ending;
    keep(api, q, S);
    api.save();
    return dlg('glass.ended', { ending: F().ENDINGS[sc.ending].name });
  }

  // ── coming into a hex: it's been walked, and Sylvara has something to say of what your year left there ──
  function onMap(api) {
    const q = api.quest('forest');
    // a year in song from before the wood could be walked
    if (!q.canon && q.S && q.S.over === 'song' && keep(api, q, q.S)) {
      if (api.mapId() === 'elfhome') {
        api.refreshExits();
        api.toast(dlg('ways.open'));
      }
      api.save();
    }
    const id = api.mapId();
    if (!isWood(id) || !q.canon) return;
    const k = keyOf(id),
      c = q.canon,
      h = c.hexes[k];
    if (!h) return; // the camp and the heart, west of it (js/explore_sylvara.js)
    q.walked = q.walked || {};
    q.walked[k] = 1;
    if (!api.allies().some(a => a.key === 'sylvara' && !a.wounded)) return;
    const said = (q.noted = q.noted || {});
    const at = list => (list || []).some(x => x.k === k);
    const lines = [
      ['first', true, () => dlg('sylvara.first')],
      ['treeDead', h.tree != null && c.trees[h.tree].dead, () => dlg('sylvara.tree-dead')],
      [
        'tree' + h.tree,
        h.tree != null && !c.trees[h.tree].dead,
        () =>
          [dlg('sylvara.tree-0'), dlg('sylvara.tree-1'), dlg('sylvara.tree-2'), dlg('sylvara.tree-3')][h.tree]
      ],
      ['burnt', h.burnt, () => dlg('sylvara.burnt')],
      ['felled', h.felled, () => dlg('sylvara.felled')],
      ['hedge', h.thicket, () => dlg('sylvara.hedge')],
      ['orcs', at(c.orcs), () => dlg('sylvara.orcs')],
      ['warren', at(c.warrens), () => dlg('sylvara.warren')],
      ['varg', at(c.varg), () => dlg('sylvara.varg')],
      ['deer', at(c.herds), () => dlg('sylvara.deer')]
    ];
    const next = lines.find(([id2, here]) => here && !said[id2]);
    if (next) {
      said[next[0]] = 1;
      api.remark('sylvara', next[2]());
    }
  }

  // ── the deer: they graze, wander, and make off when you come too close ──
  const DEER = { shy: 150, run: 170, walk: 26, back: 300 };
  function tick(api, dt, npcs, wiz, blocked) {
    for (const n of npcs) {
      if (n.role !== 'wood_deer') continue;
      const dx = n.x - wiz.x,
        dy = n.y - wiz.y,
        d = Math.hypot(dx, dy * 1.3);
      n.wait = n.wait == null ? Math.random() * 5 : n.wait - dt;
      if (d < DEER.shy) {
        const a = Math.atan2(dy, dx) + (n.x > n.hx ? 0.35 : -0.35);
        n.tx = n.x + Math.cos(a) * 160;
        n.ty = n.y + Math.sin(a) * 120;
        n.fast = 1;
        n.wait = 3 + Math.random() * 3;
      } else if (n.wait <= 0 && n.tx == null) {
        const far = Math.hypot(n.x - n.hx, n.y - n.hy) > DEER.back; // back to the herd's glade
        n.tx = (far ? n.hx : n.x) + (Math.random() - 0.5) * 180;
        n.ty = (far ? n.hy : n.y) + (Math.random() - 0.5) * 110;
        n.fast = 0;
        n.wait = 3 + Math.random() * 7;
      }
      n.moving = false;
      if (n.tx == null) continue;
      const mx = n.tx - n.x,
        my = n.ty - n.y,
        len = Math.hypot(mx, my),
        step = (n.fast ? DEER.run : DEER.walk) * dt;
      if (len < Math.max(4, step)) {
        n.tx = null;
        continue;
      }
      const ox = n.x,
        oy = n.y;
      if (!blocked(n.x + (mx / len) * step, n.y)) n.x += (mx / len) * step;
      if (!blocked(n.x, n.y + (my / len) * step)) n.y += (my / len) * step;
      if (Math.hypot(n.x - ox, n.y - oy) < step * 0.3) {
        n.tx = null;
        continue;
      }
      if (Math.abs(mx) > 6) n.face = mx > 0 ? 1 : -1;
      n.moving = true;
      n.walk = (n.walk || 0) + dt * (n.fast ? 14 : 5);
    }
  }

  // ── the wood's own map: the hexes as you kept them, and where you stand (read only: you walk it) ──
  let box = null;
  const HEX = {};
  function hexImg(kind, redraw) {
    if (!HEX[kind]) {
      const i = (HEX[kind] = new Image());
      i.onload = () => redraw();
      i.src = 'sprites/forest/hex_' + kind + '.png';
    }
    return HEX[kind].complete && HEX[kind].naturalWidth ? HEX[kind] : null;
  }
  const kindOf = h =>
    h.t === 'home'
      ? 'home'
      : h.tree != null
        ? 'ancient'
        : h.burnt
          ? 'burnt'
          : h.felled
            ? 'felled'
            : h.hamlet
              ? 'hamlet'
              : h.talan
                ? 'talan'
                : h.t;
  function openMap(api, root, onWorld) {
    closeMap();
    const q = api.quest('forest'),
      c = q.canon,
      at0 = isWood(api.mapId()) ? keyOf(api.mapId()) : W().HOME,
      here = c && !c.hexes[at0] ? (api.quest('sylvara') || {}).camp || W().HOME : at0,
      stars = Q() ? Q().marks(api) : {};
    if (!c) return false;
    box = document.createElement('div');
    box.id = 'ex-woodmap';
    box.innerHTML =
      '<div class="ewm-top"><div class="ewm-title">The Moriquende</div><button class="ex-btn ewm-world" type="button"></button><button class="ex-btn ewm-x" type="button"></button></div><canvas></canvas><div class="ewm-note"></div>';
    box.querySelector('.ewm-world').textContent = '🗺 ' + dlg('map.world-map');
    box.querySelector('.ewm-x').textContent = '✕ ' + dlg('map.close');
    const cv = box.querySelector('canvas'),
      note = box.querySelector('.ewm-note');
    root.appendChild(box);
    let sel = here,
      s = 20,
      ox = 0,
      oy = 0;
    const at = k => {
      const [a, b] = k.split(',').map(Number);
      return [ox + s * Math.sqrt(3) * (a + b / 2), oy + s * 1.5 * b];
    };
    const path = (g, x, y, r) => {
      g.beginPath();
      for (let i = 0; i < 6; i++)
        g.lineTo(x + r * Math.sin((i * Math.PI) / 3), y - r * Math.cos((i * Math.PI) / 3));
      g.closePath();
    };
    const draw = () => {
      if (!box) return;
      const w = cv.clientWidth,
        h = cv.clientHeight,
        d = Math.min(3, window.devicePixelRatio || 1);
      cv.width = w * d;
      cv.height = h * d;
      const g = cv.getContext('2d');
      g.setTransform(d, 0, 0, d, 0, 0);
      s = Math.min((w - 16) / (11 * Math.sqrt(3)), (h - 16) / 17);
      ox = w / 2;
      oy = h / 2;
      for (const k in c.hexes) {
        const [x, y] = at(k),
          hx = c.hexes[k],
          seen = (q.walked || {})[k] || k === W().HOME;
        const im = hexImg(kindOf(hx), draw);
        g.save();
        path(g, x, y, s * 0.97);
        g.clip();
        if (im) g.drawImage(im, x - s * 0.88, y - s * 1.01, s * 1.76, s * 2.02);
        else {
          g.fillStyle = '#2c4420';
          g.fill();
        }
        if (!seen) {
          g.fillStyle = 'rgba(12,16,24,0.42)'; // country you haven't walked yet
          g.fill();
        }
        const thorns = B() ? B().stageAt(api, k) : 0;
        if (thorns) B().drawHex(g, x, y, s, thorns);
        g.restore();
        if (W().onRoad(k)) {
          const [x2, y2] = at(W().across(k, 'w'));
          g.strokeStyle = 'rgba(235,205,140,0.8)';
          g.setLineDash([s * 0.18, s * 0.14]);
          g.lineWidth = Math.max(1.5, s * 0.08);
          g.beginPath();
          g.moveTo(x + (k === '5,0' ? s * 0.8 : 0), y);
          g.lineTo(x2, y2);
          g.stroke();
          g.setLineDash([]);
        }
      }
      const ring = (k, col, lw, r) => {
        const [x, y] = at(k);
        path(g, x, y, s * r);
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.stroke();
      };
      // her quest's: a gold star on each hex it wants you in
      for (const k in stars) {
        const [x, y] = at(k),
          r = Math.max(6, s * 0.36);
        g.beginPath();
        for (let i = 0; i < 10; i++)
          g.lineTo(
            x + s * 0.4 + Math.sin((i * Math.PI) / 5) * r * (i % 2 ? 0.42 : 1),
            y - s * 0.42 - Math.cos((i * Math.PI) / 5) * r * (i % 2 ? 0.42 : 1)
          );
        g.closePath();
        g.fillStyle = '#ffd666';
        g.strokeStyle = '#1a1206';
        g.lineWidth = 2;
        g.fill();
        g.stroke();
      }
      if (sel !== here) ring(sel, '#fff2c0', 2, 0.95);
      ring(here, '#ffd666', 3, 0.97);
      const [hx, hy] = at(here);
      g.fillStyle = '#ffd666';
      g.strokeStyle = '#1a1206';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(hx, hy, Math.max(4, s * 0.2), 0, 7);
      g.fill();
      g.stroke();
      const line =
        sel === here
          ? ' ' + dlg('map.here')
          : (q.walked || {})[sel] || sel === W().HOME
            ? ''
            : ' ' + dlg('map.unwalked');
      note.textContent =
        W().fullName(c, sel) +
        '.' +
        line +
        (B() ? B().mapNote(api, sel) : '') +
        (stars[sel] ? ' ★ ' + stars[sel] : '');
    };
    cv.onclick = e => {
      const r = cv.getBoundingClientRect();
      let best = null,
        bd = s;
      for (const k in c.hexes) {
        const [x, y] = at(k),
          dd = Math.hypot(x - (e.clientX - r.left), y - (e.clientY - r.top));
        if (dd < bd) {
          bd = dd;
          best = k;
        }
      }
      if (best) {
        sel = best;
        draw();
      }
    };
    box.querySelector('.ewm-x').onclick = closeMap;
    box.querySelector('.ewm-world').onclick = () => {
      closeMap();
      onWorld();
    };
    box._draw = draw;
    window.addEventListener('resize', draw);
    draw();
    return true;
  }
  function closeMap() {
    if (!box) return false;
    window.removeEventListener('resize', box._draw);
    box.remove();
    box = null;
    return true;
  }
  const mapOpen = () => !!box;

  window.ExploreWood = {
    knows,
    absent,
    title,
    sprite,
    face,
    talk,
    prep,
    gates,
    shutWhy,
    keep,
    glass,
    glassEnd,
    onMap,
    tick,
    openMap,
    closeMap,
    mapOpen,
    isWood
  };
})();
