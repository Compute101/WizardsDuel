// ═══════════════════════════════════════════════════════════════════════
// THE BRAZEN DOMINION (docs/dominion-design.md): Brassmouth's people and what goes on there, the noon bell that
// every street in the country stops for, Notice, and what you meet on its roads.
//   Notice: how much the Prefecture has heard of you (quests.dominion.notice). Telling the truth at customs, walking
//     through the Creed, casting in the street and beating a press gang all add to it. It puts your face on the
//     wanted board and more and stronger gangs on the road, and halves when you go home.
//   The Brass Shilling's landlady, players and the smith talk as every inn's do (js/explore_road.js, INNS), the
//     villages along the road are js/explore_villages.js.
//   Still to come: a lost press-gang fight means Conscripted, the Front Lines in this save (docs/frontlines-design.md,
//     "Plan: getting there from Albra"). For now they lose you on the way.
// Words: dialogue/dominion.md. State: quests.dominion = {notice, declared: 'truth' | 'lie' | 'caught', met, net,
//   coin, bell (the day you last walked through it), heard}. Hooked into js/explore_folk.js's dispatcher,
//   js/explore_road.js (REGIONS) and js/explore.js (onMap, tick, afterFight).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('dominion'); // the words: dialogue/dominion.md
  const T = 64,
    TOWN = 'brassmouth',
    SHED = 9.6 * T; // the foot of the mole: past it, you've come ashore
  // ── the numbers ──
  const N = {
    coin: Money.s(15), // to buy yourself out of the army
    net: Money.s(1),
    bell: 9000, // ms the street stands still
    step: 46, // px you may shuffle in that time
    press: [Money.s(8), Money.s(2)], // what a gang wants, and more for each point of Notice
    patrol: Money.s(6),
    deserters: Money.s(3),
    paper: 1,
    hide: 0.45, // limping past a gang
    likeness: 0.55, // talking a patrol out of a drawing
    run: [0.3, 0.7], // on foot, on a horse
    known: 3, // Notice at which a patrol has your picture
    price: [Money.s(10), Money.s(5)] // on your head
  };
  const q = api => {
    const s = api.quest('dominion');
    if (s.notice == null) Object.assign(s, { notice: 0, met: {} });
    return s;
  };
  const notice = (api, n) => {
    const s = q(api);
    s.notice = Math.max(0, Math.min(10, s.notice + n));
  };
  const inside = api => String(api.mapId() || '').startsWith('room:' + TOWN);
  const pct = p => Math.round(p * 100) + '%';
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  // ── who's here ──
  const look = (name, sex, age, fig, robe, hair, trim) => ({
    name, sex, age, fig, robe, hair, trim: trim || 'Scarlet', eyes: 'Grey', staff: 'Oak', elem: 'earth', plain: true
  }); // prettier-ignore
  const PEOPLE = {
    bm_assessor: { title: dlg('titles.assessor'), look: look('Hedwig', 'f', 'middle', 'mid_woman_2', 'Black', 'Silver') }, // prettier-ignore
    bm_recruiter: { title: dlg('titles.recruiter'), look: look('Ulrich', 'm', 'middle', 'mid_man_4', 'Black', 'Blonde') }, // prettier-ignore
    bm_sergeant: { title: dlg('titles.sergeant'), sprite: 'sprites/halberdier_fat.png', face: 'portraits/small/halberdier_fat.jpg' }, // prettier-ignore
    bm_netmender: { title: dlg('titles.netmender'), look: look('Liesl', 'f', 'old', 'old_woman_3', 'Midnight', 'Silver', 'Black') }, // prettier-ignore
    bm_captain: { title: dlg('titles.captain'), look: look('Jorun', 'f', 'middle', 'mid_woman_5', 'Teal', 'Auburn', 'Copper') }, // prettier-ignore
    bm_docker: { title: dlg('titles.docker'), look: look('A Docker', 'm', 'middle', 'mid_man_2', 'Russet', 'Brown', 'Black') }, // prettier-ignore
    bm_ostler: { title: dlg('titles.ostler'), look: look('Thilo', 'm', 'young', 'young_man_3', 'Russet', 'Brown', 'Black') }, // prettier-ignore
    bm_guard: {
      title: dlg('titles.guard'),
      sprite: 'sprites/soldier.png',
      face: 'portraits/small/soldier.jpg'
    },
    bm_queue: { title: dlg('titles.queue') }
  };
  // the queue in Bell Square: peasants, till the Dominion's own street folk are painted
  const QUEUE = ['woman_2', 'man_3', 'woman_4', 'man_1', 'woman_1'];
  const INN = {
    map: TOWN,
    loc: TOWN,
    inn: 'The Brass Shilling',
    keeper: {
      name: 'Berta Kolb',
      title: 'Landlady of the Brass Shilling',
      hello: dlg('inn.keeper'),
      bed: dlg('inn.bed'),
      ph: 'bm_landlady',
      look: look('Berta', 'f', 'middle', 'mid_woman_5', 'Crimson', 'Blonde', 'Bone')
    },
    winks: {
      name: 'Anton Riemer',
      title: 'A Winks Player',
      hello: dlg('inn.winks'),
      rules: 'normal',
      stake: 6,
      ph: 'bm_winks',
      look: look('Anton', 'm', 'middle', 'mid_man_6', 'Russet', 'Brown', 'Black')
    },
    dice: {
      name: 'Thekla Brandis',
      title: 'A Dice Player',
      hello: dlg('inn.dice'),
      stake: 6,
      hold: 21,
      ph: 'bm_dice',
      look: look('Thekla', 'f', 'old', 'old_woman_3', 'Black', 'White', 'Black')
    },
    smith: {
      name: 'Jutta Eisen',
      title: 'The Smith',
      hello: dlg('inn.smith'),
      ph: 'bm_smith',
      look: look('Jutta', 'f', 'young', 'young_woman_3', 'Ash', 'Brown', 'Black')
    }
  };
  ExploreRoad.addInn(TOWN, INN);

  const PH = () => window.Placeholders;
  async function prep(api, mapId) {
    const id = String(mapId);
    if (id !== TOWN && !id.startsWith('room:' + TOWN)) return;
    const room = id !== TOWN;
    if (PH()) await PH().probe([...Object.keys(PEOPLE), 'bm_landlady', 'bm_winks', 'bm_dice', 'bm_smith']);
    const paint = async p => {
      if (p.sprite || !p.look || (p.ph && PH() && PH().real(p.ph))) return;
      const d = await api.heroDef(p.look).catch(() => null);
      if (d) Object.assign(p, { sprite: d.sprite, face: d.face });
    };
    await Promise.all(
      room
        ? [INN.keeper, INN.winks, INN.dice].map(paint)
        : [INN.smith].map(paint).concat(
            Object.entries(PEOPLE)
              .filter(([k]) => !(PH() && PH().real(k)))
              .map(([, p]) => paint(p))
          )
    );
  }
  const knows = r => !!PEOPLE[r];
  const title = n => PEOPLE[n.role].title;
  const sprite = n =>
    (PH() && PH().real(n.role)) ||
    (n.role === 'bm_queue' ? 'sprites/folk/peasant_' + QUEUE[(n.v || 0) % QUEUE.length] + '.png' : PEOPLE[n.role].sprite) ||
    null; // prettier-ignore
  const face = n =>
    (PH() && PH().realFace(n.role)) ||
    (n.role === 'bm_queue'
      ? 'portraits/small/peasant_' + QUEUE[(n.v || 0) % QUEUE.length].split('_')[0] + '.jpg'
      : PEOPLE[n.role].face) ||
    null;
  const absent = (n, api) =>
    ['bm_queue', 'bm_recruiter', 'bm_docker', 'bm_netmender'].includes(n.role) && api.night();
  const said = {};
  const turn = (k, list) => list[(said[k] = said[k] == null ? 0 : said[k] + 1) % list.length];

  function talk(n, api) {
    const s = q(api),
      t = title(n),
      later = { label: dlg('recruiter.no') };
    switch (n.role) {
      case 'bm_assessor':
        if (!s.declared) return customs(api);
        return api.dialog(
          t,
          s.declared === 'truth'
            ? dlg('customs.again-truth')
            : s.declared === 'lie'
              ? dlg('customs.again-lie')
              : dlg('customs.again-caught')
        );
      case 'bm_recruiter':
        if (s.declared === 'lie') return api.dialog(t, dlg('recruiter.walking-stick'));
        return api.dialog(t, dlg('recruiter.hello'), [
          { label: dlg('recruiter.contract'), fn: () => api.dialog(t, dlg('recruiter.contract-text')) },
          { label: dlg('recruiter.arm'), fn: () => api.dialog(t, dlg('recruiter.arm-text')) },
          later
        ]);
      case 'bm_sergeant':
        return sergeant(api, t);
      case 'bm_netmender':
        if (s.net) return api.dialog(t, turn('net', dlg.list('netmender.friend')));
        return api.dialog(t, dlg('netmender.hello'), [
          {
            label: dlg('netmender.buy', { price: Money.say(N.net) }),
            disabled: api.purse() < N.net,
            fn: () => {
              api.addMoney(-N.net);
              s.net = 1; // she knows you: the deserters' road starts from here (still to be built)
              api.save();
              api.dialog(t, dlg('netmender.bought'));
            }
          },
          { label: dlg('netmender.boat'), fn: () => api.dialog(t, dlg('netmender.boat-text')) },
          { label: dlg('netmender.no') }
        ]);
      case 'bm_captain': {
        const fare = Money.c(3) + Money.s(10);
        return api.dialog(t, dlg('passage.hello', { fare: Money.say(fare) }), [
          {
            label: dlg('passage.go', { fare: Money.short(fare) }),
            disabled: api.purse() < fare,
            fn: () => {
              s.notice = Math.floor(s.notice / 2);
              api.board('brass', TOWN, fare);
            }
          },
          { label: dlg('passage.why'), fn: () => api.dialog(t, dlg('passage.why-text')) },
          { label: dlg('passage.no') }
        ]);
      }
      case 'bm_ostler':
        return ExploreVillages.stable(api, t, 'Mathilde', dlg('inn.ostler'));
      case 'bm_docker':
        return api.dialog(t, turn('docker', dlg.list('docker.lines')));
      case 'bm_guard':
        return api.dialog(t, turn('guard', dlg.list('guard.lines')));
      default:
        return api.dialog(t, turn('queue', dlg.list('queue.lines')));
    }
  }

  // ── customs: the first thing past the mole ──
  function customs(api) {
    const s = q(api),
      t = PEOPLE.bm_assessor.title;
    api.face(face({ role: 'bm_assessor' }));
    const say = (how, text) => () => {
      s.declared = how;
      if (how === 'truth') notice(api, 1);
      api.save();
      api.face(face({ role: 'bm_assessor' }));
      api.dialog(t, text);
    };
    api.dialog(t, dlg('customs.first'), [
      { label: dlg('customs.truth'), fn: say('truth', dlg('customs.after-truth')) },
      { label: dlg('customs.lie'), fn: say('lie', dlg('customs.after-lie')) }
    ]);
  }
  // a wizard who said they weren't, seen casting
  function caught(api) {
    const s = q(api);
    if (s.declared !== 'lie') return;
    s.declared = 'caught';
    notice(api, 2);
  }

  // ── the Brass Shilling: the coin in the tankard ──
  function sergeant(api, t) {
    const s = q(api);
    if (s.coin) return api.dialog(t, dlg('sergeant.later'));
    const done = how => {
      s.coin = how;
      api.save();
    };
    const fight = () =>
      api.battle({
        foes: [
          { key: 'dom_sergeant', level: 0, name: 'Sergeant Brandt' },
          { key: 'dom_presser', level: 0 },
          { key: 'dom_presser', level: 0 }
        ],
        from: 'bm_sergeant',
        title: dlg('road.press.title'),
        text: { win: dlg('road.press.win'), lose: dlg('road.press.lose') },
        onWin: () => {
          caught(api);
          notice(api, 1);
          done('won');
          api.dialog(t, dlg('sergeant.won'));
        },
        onLose: () => {
          const took = Math.ceil(api.purse() / 4);
          api.addMoney(-took);
          done('lost');
          api.dialog(t, dlg('sergeant.lost', { took: Money.say(took) }));
        }
      });
    api.dialog(t, dlg('sergeant.hello'), [
      {
        label: dlg('sergeant.look'),
        fn: () => {
          done('looked');
          api.dialog(t, dlg('sergeant.looked'));
        }
      },
      {
        label: dlg('sergeant.drink'),
        fn: () =>
          api.dialog(t, dlg('sergeant.drunk'), [
            { label: dlg('sergeant.fight'), fn: fight },
            {
              label: dlg('sergeant.buy-out', { price: Money.say(N.coin) }),
              disabled: api.purse() < N.coin,
              fn: () => {
                api.addMoney(-N.coin);
                done('bought');
                api.toast(dlg('sergeant.bought-out'));
              }
            }
          ])
      },
      { label: dlg('sergeant.no') }
    ]);
  }

  // ── the wanted board (the only thing here you look at that changes) ──
  function inspect(o, api) {
    if (api.mapId() !== TOWN || o.lore !== 'wanted') return false;
    const n = q(api).notice,
      price = Money.say(N.price[0] + N.price[1] * n),
      [name] = api.lore('wanted') || ['The Wanted Board'];
    api.dialog(
      name,
      n >= 7
        ? dlg('wanted.most', { price })
        : n >= 4
          ? dlg('wanted.more', { price })
          : n >= 2
            ? dlg('wanted.some')
            : dlg('wanted.none')
    );
    return true;
  }

  // the town's big doors, which aren't for you (the houses': js/explore_villages.js)
  const DOORS = {
    dmBarracks: dlg('doors.barracks'),
    dmPrefecture: dlg('doors.prefecture'),
    dmRecruit: dlg('doors.recruit'),
    dmCustoms: dlg('doors.customs')
  };
  const knock = (mapId, o) => (DOORS[o.kind] ? { label: 'Knock', text: DOORS[o.kind] } : null);

  // ── noon: the bell, and everybody stands and says the Creed ──
  let bell = null, // {t: when it ends, x, y (where you stood), moved}
    last = null, // the clock, last we looked
    ac = null;
  const mine = api => api.mapId() === TOWN || (api.land && api.land() === 'dominion' && !api.interior());
  function toll() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      for (let i = 0; i < 4; i++)
        for (const [f, v, d] of [
          [82, 0.22, 3.2],
          [164, 0.13, 2.4],
          [197, 0.08, 1.8],
          [262, 0.05, 1.2]
        ]) {
          const o = ac.createOscillator(),
            g = ac.createGain(),
            t = ac.currentTime + i * 2.1;
          o.frequency.value = f;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(v, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0004, t + d);
          o.connect(g).connect(ac.destination);
          o.start(t);
          o.stop(t + d + 0.1);
        }
    } catch (e) {} // no sound to be had
  }
  function ring(api) {
    const s = q(api),
      now = performance.now(),
      [x, y] = api.at(),
      creed = dlg.list('bell.creed');
    bell = { t: now + N.bell, x, y, map: api.mapId() };
    toll();
    api.crowd().forEach((w, i) => {
      w.path = null;
      w.moving = false;
      w.wait = N.bell / 1000;
      w.greet = creed[i % creed.length];
      w.greetAt = now + (i % 3) * 1900;
    });
    if (!s.heard) {
      s.heard = 1;
      api.toast(dlg('bell.first'));
    }
  }
  function tick(api) {
    const at = api.mapId(),
      s = at === TOWN && q(api);
    // ashore, and nobody's asked you anything yet
    if (s && !s.declared && !api.kid() && !api.busy() && api.calm() && api.at()[1] > SHED)
      return customs(api);
    const c = api.clock(),
      was = last;
    last = c;
    if (!mine(api)) return void (bell = null);
    if (bell) {
      if (bell.map !== at) return void (bell = null);
      const [x, y] = api.at();
      if (!bell.moved && Math.hypot(x - bell.x, y - bell.y) > N.step) {
        bell.moved = 1;
        const d = q(api);
        if (!api.kid() && d.bell !== api.day()) {
          d.bell = api.day();
          notice(api, 1);
          api.toast(dlg('bell.walked'));
        }
      }
      if (performance.now() > bell.t) {
        if (!bell.moved && q(api).heard < 2) {
          q(api).heard = 2;
          api.toast(dlg('bell.stood'));
        }
        bell = null;
      }
    } else if (was != null && was < 720 && c >= 720 && c < 726 && !api.busy()) ring(api);
  }
  // the Sergeant's corner of the tap-room, and his friends'
  function onMap(api) {
    last = null;
    bell = null;
    if (!inside(api) || api.kid()) return;
    const k = api.npcPos('way_keeper');
    if (!k) return;
    const f = api.freeSpot(Math.floor(k.x / T) + 2, Math.floor(k.y / T) + 1);
    if (f) api.addNpc({ role: 'bm_sergeant', x: (f.tx + 0.5) * T, y: (f.ty + 0.6) * T });
  }

  // ── the roads (js/explore_road.js asks its region first) ──
  const pickW = t => {
    let r = Math.random() * t.reduce((a, x) => a + x[1], 0);
    for (const [k, w] of t) if ((r -= w) < 0) return k;
    return t[0][0];
  };
  function roll(ctx, friendly, api) {
    if (friendly) {
      if (Math.random() < 0.45) return null; // a road's a road: the pedlar, a shrine, the weather
      return { kind: 'dominion', what: rnd(['hospital', 'singing', 'paper', 'crow', 'news', 'news']) };
    }
    const n = q(api).notice;
    const what = pickW([
      ['press', 3 + n * 0.5],
      ['patrol', 2 + n * 0.3],
      ['deserters', 2.5]
    ]);
    return { kind: 'dominion', what, n };
  }
  // the Dominion salutes who it thinks it owns: Malachar and Frederick
  const escorted = api => ['malachar', 'frederick'].some(k => api.withYou(k));
  // the best word you could carry: a house of Gilden that trusts you
  function letter(api) {
    const st = api.quest('gilden').st || {},
      h = ['quarrender', 'varenne', 'ashcombe']
        .filter(k => (st[k] || 0) >= 3)
        .sort((a, b) => st[b] - st[a])[0];
    return h ? 'House ' + h.charAt(0).toUpperCase() + h.slice(1) : null;
  }
  function present(api, ctx, ev, cb) {
    const on = () => cb.done(0),
      go = { label: dlg('road.on'), fn: on },
      t = 'On the Brass Road',
      say = (title, text, ch) => api.dialog(title, text, ch || [go]);
    const s = q(api),
      n = ev.n || 0;
    if (ev.what === 'news') return say(t, rnd(dlg.list('road.quiet.news')));
    if (ev.what === 'singing') return say(t, dlg('road.quiet.singing'));
    if (ev.what === 'crow') return say(t, dlg('road.quiet.crow'));
    if (ev.what === 'hospital')
      return say(t, dlg('road.quiet.hospital'), [
        {
          label: dlg('road.quiet.whistle'),
          fn: () => {
            api.toast(dlg('road.quiet.whistled'));
            on();
          }
        },
        go
      ]);
    if (ev.what === 'paper')
      return say(t, dlg('road.quiet.paper'), [
        {
          label: dlg('road.quiet.buy-paper', { price: Money.say(N.paper) }),
          disabled: api.purse() < N.paper,
          fn: () => {
            api.addMoney(-N.paper);
            api.toast(dlg('road.quiet.papers-read'));
            on();
          }
        },
        go
      ]);

    // the ones who want something
    const run = ctx.horse ? N.run[1] : N.run[0],
      W = {
        press: {
          title: dlg('road.press.title'),
          win: dlg('road.press.win'),
          lose: dlg('road.press.lose'),
          lost: dlg('road.press.lost'),
          foes: [{ key: 'dom_sergeant', level: n >= 6 ? 1 : 0 }].concat(
            Array.from({ length: n >= 4 ? 3 : 2 }, () => ({ key: 'dom_presser', level: n >= 8 ? 1 : 0 }))
          ),
          more: 2
        },
        patrol: {
          title: dlg('road.patrol.title'),
          win: dlg('road.patrol.win'),
          lose: dlg('road.patrol.lose'),
          lost: dlg('road.patrol.lost'),
          foes: [
            { key: 'halberdier', level: 1, name: 'Prefecture Rider' },
            { key: 'halberdier', level: 1, name: 'Prefecture Rider' }
          ],
          more: 3
        },
        deserters: {
          title: dlg('road.deserters.title'),
          win: dlg('road.deserters.win'),
          lose: dlg('road.deserters.lose'),
          lost: dlg('road.deserters.lost'),
          foes: Array.from({ length: 3 }, () => ({ key: 'halberdier', level: 0, name: 'Deserter' })),
          more: 0
        }
      }[ev.what];
    if (!W) return on();
    const fight = () =>
      api.battle({
        foes: W.foes,
        arena: ctx.arena,
        text: { win: W.win, lose: W.lose },
        onWin: () => {
          caught(api);
          notice(api, W.more);
          api.save();
          say(W.title, W.win);
        },
        onLose: () => cb.lost({ rob: true, say: W.lost })
      });
    const F = { label: dlg('road.fight'), fn: fight },
      R = {
        label: ctx.horse ? dlg('road.ride', { odds: pct(run) }) : dlg('road.run', { odds: pct(run) }),
        fn: () => {
          if (Math.random() >= run) return say(W.title, dlg('road.caught'), [F]);
          notice(api, 1);
          api.toast(dlg('road.away'));
          cb.done(1);
        }
      },
      pay = (label, p, after) => ({
        label,
        disabled: api.purse() < p,
        fn: () => {
          api.addMoney(-p);
          after();
        }
      }),
      chance = (label, p, ok, fail) => ({
        label,
        fn: () => {
          if (Math.random() >= p) return say(W.title, fail, [F]);
          api.toast(ok);
          on();
        }
      });
    if (ev.what === 'deserters')
      return say(W.title, dlg('road.deserters.text'), [
        {
          label: dlg('road.deserters.food'),
          fn: () => {
            s.fed = (s.fed || 0) + 1;
            say(W.title, dlg('road.deserters.fed'), [{ label: dlg('road.on'), fn: () => cb.done(1) }]);
          }
        },
        pay(dlg('road.deserters.money', { price: Money.say(N.deserters) }), N.deserters, () =>
          say(W.title, dlg('road.deserters.paid'))
        ),
        F
      ]);
    if (ev.what === 'patrol') {
      if (n < N.known || escorted(api))
        return say(W.title, dlg('road.patrol.text') + '\n\n' + dlg('road.patrol.pass'));
      return say(W.title, dlg('road.patrol.text') + '\n\n' + dlg('road.patrol.likeness'), [
        chance(
          dlg('road.patrol.bad-likeness', { odds: pct(N.likeness) }),
          N.likeness,
          dlg('road.patrol.bad-ok'),
          dlg('road.patrol.bad-fail')
        ),
        pay(dlg('road.patrol.sorry', { price: Money.say(N.patrol) }), N.patrol, () => {
          api.toast(dlg('road.patrol.sorry-ok'));
          on();
        }),
        F,
        R
      ]);
    }
    // a press gang
    if (escorted(api)) return say(W.title, dlg('road.press.friends'));
    const price = N.press[0] + N.press[1] * n,
      house = letter(api),
      ch = [];
    if (house)
      ch.push({
        label: dlg('road.press.papers', { house }),
        fn: () => {
          api.toast(dlg('road.press.papers-ok'));
          on();
        }
      });
    ch.push(
      chance(
        dlg('road.press.hide', { odds: pct(N.hide) }),
        N.hide,
        dlg('road.press.hide-ok'),
        dlg('road.press.hide-fail')
      ),
      pay(dlg('road.press.pay', { price: Money.say(price) }), price, () => {
        api.toast(dlg('road.press.paid'));
        on();
      }),
      F,
      R
    );
    say(W.title, rnd(dlg.list('road.press.text')), ch);
  }
  ExploreRoad.addRegion('dominion', { roll, present });

  window.ExploreDominion = {
    knows,
    title,
    sprite,
    face,
    absent,
    talk,
    inspect,
    knock,
    prep,
    onMap,
    tick,
    present,
    notice: api => q(api).notice,
    placeholder: n => !(PH() && PH().real(n.role)),
    _ring: ring,
    N
  };
})();
