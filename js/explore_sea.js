// ═══════════════════════════════════════════════════════════════════════
// OVER THE NARROWS: passages by sea and by air, and what's drawn and said on the Mainland's map
// (maps/world_mainland.json, made by tools/make_mainland.js; docs/mainland-design.md, "The groundwork").
// js/explore.js plays a voyage as it does a journey by road (`trip`, with a `lane`): a leg a day, and each day
// asks roll() whether anything happens; present(api, {lane}, ev, cb) plays it: dolphins, a bottle, a storm (you're
// the wizard: calm it, or ward the ship), lightning, Varg reavers (pay, or fight them on the deck), somebody from the Mainland
// (js/explore_travellers.js)… Nothing here turns a ship back: a lost fight costs money, and she sails on.
// Albra's companions stay in Albra (board() in js/explore.js): they see you off and meet you.
// State: quests.sea = { trial, horse (Albra's, stabled in Gilden), mhorse (one bought on the Mainland, left there), seen: [what's happened lately], landed: {place: 1} }
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('voyages'); // the words: dialogue/voyages.md
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  // ── the numbers ──
  const SEA = {
    event: 0.5, // a day's chance of anything happening
    storm: 0.25, // of what happens on the way, how much is weather
    lightning: 0.4, // of the weather, how much is lightning
    mend: 2, // hours mending what a ward of the wrong element let through
    varg: 0.22, // of what happens at sea, how much is reavers (never to a little explorer)
    traveller: 0.2, // somebody from the Mainland, if there's one to meet
    toll: Money.s(12), // what the Varg ask, or a third of your purse if that's less
    loot: [Money.s(4), Money.s(12)],
    wreck: [Money.s(5), Money.s(15)],
    below: 4, // HP, for a storm nobody calmed
    late: 5, // hours it costs you, by sea; going round it, by air
    recent: 4 // the last few happenings don't come round again
  };
  const QUIET = {
    sea: ['dolphins', 'cook', 'song', 'bottle', 'wreck'],
    air: ['tea', 'geese', 'clouds', 'ice', 'hammock']
  };
  const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
  const q = api => {
    const s = api.quest('sea');
    if (!s.seen) s.seen = [];
    return s;
  };

  // ── the passages ──
  const laneById = (world, id) => ((world && world.lanes) || []).find(l => l.id === id) || null;
  const laneBetween = (world, a, b) =>
    ((world && world.lanes) || []).find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)) || null;
  const courses = new Map(); // a lane's line on the map, worked out once
  function course(world, L, loc) {
    if (!courses.has(L.id)) {
      const A = loc(L.a),
        B = loc(L.b);
      courses.set(L.id, WorldInk.smooth([[A.x, A.y], ...L.via, [B.x, B.y]], 10));
    }
    return courses.get(L.id);
  }
  // the point `u` (0–1) of the way along a line
  function along(pts, u) {
    let len = 0;
    for (let i = 1; i < pts.length; i++)
      len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let d = Math.max(0, Math.min(1, u)) * len;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1],
        [bx, by] = pts[i],
        s = Math.hypot(bx - ax, by - ay);
      if (d <= s && s) return { x: ax + ((bx - ax) * d) / s, y: ay + ((by - ay) * d) / s, dx: bx - ax };
      d -= s;
    }
    const e = pts[pts.length - 1];
    return { x: e[0], y: e[1], dx: 1 };
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const shipName = L => cap(L.ship);
  const daysOf = L => (L.days ? (L.days === 1 ? 'a day' : L.days + ' days') : 'a night');

  // ── what the map says ──
  const label = (L, fare) =>
    L.by === 'air'
      ? dlg('panel.berth-air', { days: daysOf(L), fare: Money.short(fare) })
      : dlg('panel.berth-sea', { days: daysOf(L), fare: Money.short(fare) });
  const aboard = (L, trip, to) =>
    L.days
      ? dlg('panel.aboard', { day: Math.min(L.days, trip.leg + 1), days: L.days, to })
      : dlg('panel.aboard-night', { to });
  const slept = (place, camp, time) =>
    camp ? dlg('panel.camped', { place, time }) : dlg('panel.slept', { place, time });
  function nights(world, path, loc) {
    return path.some(id => loc(id).kind === 'camp') ? dlg('panel.nights-trail') : dlg('panel.nights');
  }
  // the front, on the March Road: open once an act of the Front Lines has been seen to its end
  function openRoad(api, why) {
    const f = api.quest('front');
    return why === 'front' ? !!(f && f.v && (f.ending || f.act > 1)) : true;
  }
  // why there's no way by road: the front, if that's all that's in the way
  function noRoad(api, world, from, to, shut) {
    if (from.twin) return dlg('panel.from-gilden');
    const reach = new Set([from.id]);
    for (let grew = true; grew; ) {
      grew = false;
      for (const [a, b] of world.roads)
        if (reach.has(a) !== reach.has(b)) {
          reach.add(a).add(b);
          grew = true;
        }
    }
    const blocked = world.roads.some(r => shut(r[2]));
    return reach.has(to.id) && blocked && api.quest('sea').trial
      ? dlg('panel.shut-front')
      : dlg('panel.no-road');
  }
  const names = l => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const seeOff = who => dlg('quay.see-off', { who: names(who) });
  const meetYou = who => dlg('quay.meet-you', { who: names(who), are: who.length > 1 ? 'are' : 'is' });
  const beaten = took => (took ? dlg('quay.beaten-robbed', { took }) : dlg('quay.beaten'));
  const ashore = (L, place) =>
    L.by === 'air'
      ? dlg('quay.ashore-air', { ship: shipName(L), place })
      : dlg('quay.ashore-sea', { ship: shipName(L), place });
  function landed(api, id) {
    const s = q(api);
    (s.landed = s.landed || {})[id] = 1;
  }

  // ── a day aboard ──
  function roll(api, L, kid) {
    if (!L || !L.days || Math.random() >= SEA.event) return null;
    const s = q(api);
    if (Math.random() < SEA.storm) return { kind: Math.random() < SEA.lightning ? 'lightning' : 'storm' };
    if (!kid && L.by === 'sea' && Math.random() < SEA.varg) return { kind: 'varg' };
    const tr =
      !kid && Math.random() < SEA.traveller && window.ExploreTravellers && ExploreTravellers.onRoad(api);
    if (tr) return { kind: 'traveller', id: tr };
    const pool = QUIET[L.by].filter(k => !s.seen.includes(k)),
      kind = rnd(pool);
    s.seen.push(kind);
    if (s.seen.length > SEA.recent) s.seen.shift();
    return { kind };
  }
  function present(api, ctx, ev, cb) {
    const L = ctx.lane,
      where = shipName(L),
      on = () => cb.done(0);
    api.face(null);
    if (ev.kind === 'traveller') return ExploreTravellers.road(api, ev.id, on);
    if (ev.kind === 'varg') return reavers(api, cb);
    if (ev.kind === 'wizard') return on(); // (a save from when you could hire one)
    if (ev.kind === 'storm') return storm(api, L, cb);
    if (ev.kind === 'lightning') return lightning(api, L, cb);
    const say = (text, choices) => api.dialog(where, text, choices);
    const then = text => say(text, [{ label: 'Go on', fn: on }]);
    if (L.by === 'air') {
      if (ev.kind === 'ice')
        return say(dlg('air.ice.text'), [
          { label: dlg('air.ice.melt'), fn: () => then(dlg('air.ice.after')) },
          { label: dlg('air.ice.sorry'), fn: on }
        ]);
      const A = {
        tea: [dlg('air.tea.text'), dlg('air.tea.go')],
        geese: [dlg('air.geese.text'), dlg('air.geese.go')],
        clouds: [dlg('air.clouds.text'), dlg('air.clouds.go')],
        hammock: [dlg('air.hammock.text'), dlg('air.hammock.go')]
      }[ev.kind];
      return A ? say(A[0], [{ label: A[1], fn: on }]) : on();
    }
    if (ev.kind === 'cook')
      return say(dlg('sea.cook.text'), [
        {
          label: dlg('sea.cook.light'),
          fn: () => {
            api.heal(3);
            then(dlg('sea.cook.after'));
          }
        },
        { label: dlg('sea.cook.sorry'), fn: on }
      ]);
    if (ev.kind === 'bottle')
      return say(dlg('sea.bottle.text'), [
        { label: dlg('sea.bottle.throw'), fn: () => then(dlg('sea.bottle.after-throw')) },
        { label: dlg('sea.bottle.keep'), fn: () => then(dlg('sea.bottle.after-keep')) }
      ]);
    if (ev.kind === 'wreck')
      return say(dlg('sea.wreck.text'), [
        {
          label: dlg('sea.wreck.haul'),
          fn: () => {
            const n = between(SEA.wreck);
            api.addMoney(n);
            then(dlg('sea.wreck.after-haul', { found: Money.say(n) }));
          }
        },
        { label: dlg('sea.wreck.leave'), fn: () => then(dlg('sea.wreck.after-leave')) }
      ]);
    if (ev.kind === 'song') return say(dlg('sea.song.text'), [{ label: dlg('sea.song.go'), fn: on }]);
    return say(dlg('sea.dolphins.text'), [{ label: dlg('sea.dolphins.go'), fn: on }]);
  }
  // a storm: you're the wizard aboard (the user's rule: nobody's hired; ships' wizards are the Counting House's).
  // Water or Air calms it (Air parts it, by air); anyone else wards the ship. A real cast: miss it, or can't, and
  // you hold on, or go round, and lose hours
  function storm(api, L, cb) {
    const air = L.by === 'air',
      say = (text, go, late) => api.dialog(shipName(L), text, [{ label: go, fn: () => cb.done(late) }]);
    const mg = api.magic() || { elems: [], cats: [] },
      can = c => (mg.cats || []).includes(c),
      own = ['water', 'air'].filter(e => (e === 'air' || !air) && can('dispel') && mg.elems.includes(e)),
      home = (api.homeElem && api.homeElem()) || mg.elems[0],
      ward = !own.length && can('protect') && mg.elems.includes(home);
    const cast = (cat, elem, label, done, miss) => ({
      label,
      fn: () =>
        api
          .practise({ cat, elem, tier: Math.min(2, mg.rings || 1) })
          .then(ok => (ok ? say(done, dlg('sea.storm.on'), 0) : ride(miss)))
    });
    const mine = own.map(e =>
      air
        ? cast('dispel', e, dlg('air.storm.try'), dlg('air.storm.self'), dlg('air.storm.self-miss'))
        : e === 'air'
          ? cast('dispel', e, dlg('sea.storm.try-air'), dlg('sea.storm.self-air'), dlg('sea.storm.self-miss'))
          : cast(
              'dispel',
              e,
              dlg('sea.storm.try-water'),
              dlg('sea.storm.self-water'),
              dlg('sea.storm.self-miss')
            )
    );
    if (ward)
      mine.push(
        air
          ? cast(
              'protect',
              home,
              dlg('air.storm.try-ward'),
              dlg('air.storm.ward'),
              dlg('air.storm.ward-miss')
            )
          : cast(
              'protect',
              home,
              dlg('sea.storm.try-ward'),
              dlg('sea.storm.ward'),
              dlg('sea.storm.ward-miss')
            )
      );
    const text = air
      ? mine.length
        ? dlg('air.storm.text-self')
        : dlg('air.storm.text')
      : mine.length
        ? dlg('sea.storm.text-self')
        : dlg('sea.storm.text');
    const ride = (words, first) =>
      api.dialog(
        shipName(L),
        words,
        (first || []).concat([
          {
            label: air ? dlg('air.storm.round') : dlg('sea.storm.below'),
            fn: () => {
              if (!air) api.hurt(SEA.below);
              say(
                air ? dlg('air.storm.after-round') : dlg('sea.storm.after-below', { hurt: SEA.below }),
                dlg('sea.storm.on'),
                SEA.late
              );
            }
          }
        ])
      );
    ride(text, mine);
  }
  // lightning, after the mast or the balloon (the user's idea): a Lightning ward drinks it, and there's stormglass in
  // the bottom afterwards. Any other ward keeps most of it off, and there's some mending to do; never an Ice one,
  // since Lightning is what unravels Ice. Missed, or no ward to cast: it strikes
  function lightning(api, L, cb) {
    const air = L.by === 'air',
      mg = api.magic() || { elems: [], cats: [] },
      home = api.homeElem && api.homeElem(),
      known = (mg.cats || []).includes('protect') ? mg.elems : [],
      other = [home].concat(known).find(e => e !== 'ice' && known.includes(e)),
      elem = known.includes('lightning') ? 'lightning' : other,
      own = elem === 'lightning';
    const end = (text, late) =>
      api.dialog(shipName(L), text, [{ label: dlg('sea.storm.on'), fn: () => cb.done(late) }]);
    const struck = () => {
      if (!air) api.hurt(SEA.below);
      end(air ? dlg('air.lightning.struck') : dlg('sea.lightning.struck', { hurt: SEA.below }), SEA.late);
    };
    const choices = [];
    if (elem)
      choices.push({
        label: own ? dlg('sea.lightning.own') : dlg('sea.lightning.ward'),
        fn: () =>
          api.practise({ cat: 'protect', elem, tier: Math.min(2, mg.rings || 1) }).then(ok => {
            if (!ok) return struck();
            if (own) api.addSpill('lightning', 1);
            if (own) end(air ? dlg('air.lightning.drunk') : dlg('sea.lightning.drunk'), 0);
            else end(air ? dlg('air.lightning.held') : dlg('sea.lightning.held'), SEA.mend);
          })
      });
    choices.push({ label: air ? dlg('air.lightning.hope') : dlg('sea.lightning.hope'), fn: struck });
    api.dialog(shipName(L), air ? dlg('air.lightning.text') : dlg('sea.lightning.text'), choices);
  }
  function reavers(api, cb) {
    const toll = Math.min(SEA.toll, Math.ceil(api.purse() / 3)),
      choices = [];
    if (toll > 0)
      choices.push({
        label: dlg('sea.varg.pay', { toll: Money.say(toll) }),
        fn: () => {
          api.addMoney(-toll);
          api.toast(dlg('sea.varg.paid'));
          cb.done(0);
        }
      });
    choices.push({
      label: dlg('sea.varg.fight'),
      fn: () =>
        api.battle({
          foes: [
            { key: 'varg', level: 0, name: 'Varg Reaver' },
            { key: 'varg', level: 0, name: 'Varg Reaver' }
          ],
          arena: 'deck',
          text: { win: dlg('sea.varg.win'), lose: dlg('sea.varg.lose') },
          onWin: () => {
            const n = between(SEA.loot);
            api.addMoney(n);
            api.dialog(dlg('sea.varg.title'), dlg('sea.varg.after', { loot: Money.say(n) }), [
              { label: dlg('sea.varg.on'), fn: () => cb.done(0) }
            ]);
          },
          onLose: () => cb.lost({ rob: true })
        })
    });
    api.dialog(dlg('sea.varg.title'), dlg('sea.varg.text'), choices);
  }

  // ── on the map ──
  const INK = '#3a2810';
  function drawLanes(g, world, L, now, open) {
    const loc = id => world.locations.find(l => l.id === id);
    for (const l of world.lanes) {
      const A = L(l.a),
        B = L(l.b);
      if (!A || !B) continue;
      WorldInk.lane(g, course(world, l, loc), l.by, now === l.id || (open(A) && open(B)));
    }
  }
  function roof(g, x, y, w, h) {
    g.fillRect(x - w / 2, y - h, w, h);
    g.beginPath();
    g.moveTo(x - w / 2 - 1.5, y - h);
    g.lineTo(x, y - h - w * 0.62);
    g.lineTo(x + w / 2 + 1.5, y - h);
    g.fill();
  }
  function anchor(g, x, y) {
    g.lineWidth = 1.7;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + 11);
    g.moveTo(x - 4, y + 3);
    g.lineTo(x + 4, y + 3);
    g.moveTo(x - 6, y + 7);
    g.quadraticCurveTo(x, y + 15, x + 6, y + 7);
    g.stroke();
  }
  function hull(g, x, y, k, sail) {
    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(x - 13 * k, y - 4 * k);
    g.lineTo(x + 13 * k, y - 4 * k);
    g.lineTo(x + 8 * k, y + 3 * k);
    g.lineTo(x - 8 * k, y + 3 * k);
    g.fill();
    g.fillRect(x - k, y - 20 * k, 2 * k, 16 * k);
    g.fillStyle = sail;
    g.beginPath();
    g.moveTo(x + k, y - 19 * k);
    g.lineTo(x + 11 * k, y - 8 * k);
    g.lineTo(x + k, y - 6 * k);
    g.fill();
  }
  // a place's mark; false if it isn't one of these
  function mark(g, l) {
    const { x, y } = l;
    g.fillStyle = INK;
    if (l.kind === 'capital') {
      // a walled city: towers in a ring wall
      g.strokeStyle = INK;
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(x, y + 2, 21, 13, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(236,222,180,0.85)';
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      for (const [dx, h, w] of [
        [-12, 9, 6],
        [-4, 15, 7],
        [5, 11, 6],
        [12, 8, 5]
      ])
        roof(g, x + dx, y + 7, w, h);
      return true;
    }
    if (l.kind === 'haven' || l.kind === 'village' || (l.kind === 'town' && l.land)) {
      for (const [dx, dy] of l.kind === 'village'
        ? [
            [-5, 4],
            [6, 7]
          ]
        : [
            [-10, 4],
            [1, -1],
            [11, 6]
          ])
        roof(g, x + dx, y + dy, 9, 6);
      if (l.kind === 'haven') anchor(g, x, y + 8);
      return true;
    }
    if (l.kind === 'pass') {
      // a gate between two peaks
      g.beginPath();
      g.moveTo(x - 20, y + 8);
      g.lineTo(x - 10, y - 13);
      g.lineTo(x - 4, y + 1);
      g.lineTo(x - 4, y + 8);
      g.moveTo(x + 20, y + 8);
      g.lineTo(x + 10, y - 13);
      g.lineTo(x + 4, y + 1);
      g.lineTo(x + 4, y + 8);
      g.fill();
      g.fillRect(x - 5, y - 2, 10, 2.4);
      return true;
    }
    if (l.kind === 'pit') {
      // a ring of stakes and a red flag
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x, y + 2, 13, 7, 0, 0, Math.PI * 2);
      g.stroke();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        g.beginPath();
        g.moveTo(x + Math.cos(a) * 13, y + 3 + Math.sin(a) * 7);
        g.lineTo(x + Math.cos(a) * 14, y - 4 + Math.sin(a) * 7);
        g.stroke();
      }
      g.fillRect(x - 1, y - 19, 2, 19);
      g.fillStyle = '#9a2a1a';
      g.fillRect(x + 1, y - 19, 11, 7);
      return true;
    }
    if (l.kind === 'stage') {
      roof(g, x, y + 3, 6.5, 4);
      return true;
    }
    if (l.kind === 'camp') {
      g.beginPath();
      g.moveTo(x - 5, y + 3);
      g.lineTo(x, y - 5);
      g.lineTo(x + 5, y + 3);
      g.fill();
      return true;
    }
    if (l.kind === 'abroad') {
      hull(g, x, y, 1, '#eadcb4');
      return true;
    }
    return false;
  }
  // your ship, or your airship, where she's got to
  function drawShip(g, p, L, t) {
    const y = p.y + Math.sin(t / 420) * 1.6;
    g.save();
    g.translate(p.x, y);
    if (p.dx < 0) g.scale(-1, 1);
    if (L.by === 'air') {
      g.fillStyle = '#e2c88a';
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(0, -20, 20, 9.5, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-19, -20);
      g.quadraticCurveTo(0, -11, 19, -20);
      g.moveTo(-9, -12);
      g.lineTo(-6, -4);
      g.moveTo(9, -12);
      g.lineTo(6, -4);
      g.stroke();
      g.fillStyle = INK;
      g.fillRect(-7, -5, 14, 5);
      g.beginPath();
      g.moveTo(-19, -20);
      g.lineTo(-27, -26);
      g.lineTo(-27, -14);
      g.fill();
    } else hull(g, 0, 0, 1.3, L.id === 'pitboat' ? '#9a2a1a' : '#f0e4c4');
    g.restore();
  }

  function trialHello(api) {
    api.face(null);
    api.dialog('The Mainland', dlg('trial.hello'), [
      { label: dlg('trial.look'), fn: () => api.mainlandMap() },
      { label: dlg('trial.stay'), fn: () => {} }
    ]);
  }

  window.ExploreSea = {
    SEA,
    laneById,
    laneBetween,
    course,
    along,
    shipName,
    label,
    aboard,
    slept,
    nights,
    openRoad,
    noRoad,
    seeOff,
    meetYou,
    beaten,
    ashore,
    landed,
    roll,
    present,
    drawLanes,
    drawShip,
    mark,
    trialHello
  };
})();
