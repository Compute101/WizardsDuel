// ═══════════════════════════════════════════════════════════════════════
// THE VILLAGES ON THE MAINLAND'S ROADS: every day's stop on the chart (maps/world_mainland.json, kind 'stage') is a
// village you can walk about, as Albra's wayside inns are, once its country has a kit (tools/mapgen/town.js, KITS).
//   The map ('way:<stop id>') is built when you get there, always the same for the same stop. Its people are made
// from the stop too: a landlord, a winks player and a dice player in the taproom and a smith outside (their talk is
// js/explore_road.js's, through INNS: a bed, stabling, dressings, the road, a game), and here an ostler, who sells
// horses, and two locals. In the Dominion people say one thing in the street and another indoors.
//   A new country: a KITS entry, its people below (LANDS), its lines in dialogue/villages.md.
// Words: dialogue/villages.md. State: none (a horse is js/explore.js's).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('villages'); // the words: dialogue/villages.md
  const HORSE = Money.c(2) + Money.s(5); // a Mainland horse
  const LANDS = {
    dominion: {
      men: ['Dietmar', 'Heino', 'Lothar', 'Egon', 'Volker', 'Reinhold', 'Emil', 'Gustav', 'Bodo', 'Kaspar', 'Joachim'], // prettier-ignore
      women: [
        'Irmgard',
        'Trudel',
        'Lotte',
        'Käthe',
        'Walburga',
        'Frieda',
        'Rosel',
        'Erna',
        'Minna',
        'Elfriede'
      ],
      family: ['Pohl', 'Kessler', 'Brühl', 'Zander', 'Hahn', 'Vogt', 'Lindner', 'Ziegler', 'Böhm', 'Henkel', 'Moser', 'Rausch', 'Dorn'], // prettier-ignore
      robes: ['Black', 'Ash', 'Russet', 'Midnight'],
      trims: ['Scarlet', 'Black', 'Copper'],
      horses: ['Forty-One', 'Major', 'Regulation', 'Turnip', 'Sergeant', 'Biscuit'],
      w: dlg.under('dominion')
    }
  };
  // the figures without a wizard's hat or hood
  const FIGS = {
    m: [
      ['young', 'young_man_3'],
      ['middle', 'mid_man_2'],
      ['middle', 'mid_man_4'],
      ['middle', 'mid_man_6'],
      ['old', 'old_man_3']
    ],
    f: [
      ['young', 'young_woman_3'],
      ['young', 'young_woman_4'],
      ['middle', 'mid_woman_2'],
      ['middle', 'mid_woman_5'],
      ['old', 'old_woman_3']
    ]
  };
  const HAIR = {
    young: ['Blonde', 'Brown', 'Auburn', 'Copper'],
    middle: ['Brown', 'Black', 'Blonde', 'Auburn'],
    old: ['Silver', 'White']
  };
  const ROLES = ['keeper', 'winks', 'dice', 'smith', 'ostler', 'local1', 'local2'];

  const say = (t, at) => t.replace(/\{(\w+)\}/g, (all, k) => (k in at ? at[k] : all));
  const stops = {}; // map id → {loc, name, old, P: role → person}
  let where = () => null; // a location on the chart by its id (js/explore.js, use)
  const isVillage = id => /^way:/.test(id || '');
  const mapOf = id => String(id || '').replace(/^room:/, '').split('#')[0]; // prettier-ignore

  // who lives there: rolled from its id, so they're the same every time you come
  function village(id) {
    id = mapOf(id);
    if (stops[id] || !isVillage(id)) return stops[id] || null;
    const loc = where(id.slice(4)),
      L = loc && LANDS[loc.land];
    if (!L) return null;
    const r = ExplorePieces.rng(TownKit.hash(id) ^ 0x71c3),
      pick = a => a[Math.floor(r() * a.length)],
      deal = list => {
        const a = list.slice();
        return () => a.splice(Math.floor(r() * a.length), 1)[0];
      },
      names = { m: deal(L.men), f: deal(L.women) },
      figs = { m: deal(FIGS.m), f: deal(FIGS.f) },
      family = deal(L.family),
      P = {};
    const coin = r() < 0.5 ? 1 : 0;
    ROLES.forEach((role, i) => {
      const sex = (i + coin) % 2 ? 'f' : 'm',
        [age, fig] = figs[sex](),
        first = names[sex]();
      P[role] = {
        name: first + ' ' + family(),
        look: {
          name: first,
          sex,
          age,
          fig,
          robe: pick(L.robes),
          trim: pick(L.trims),
          hair: pick(HAIR[age]),
          skin: pick(['Natural', 'Pale', 'Fair', 'Tan']),
          eyes: 'Grey',
          staff: 'Oak',
          elem: 'earth',
          plain: true
        }
      };
    });
    const K = TownKit.KITS[loc.land],
      old = K.old ? K.old[TownKit.hash(id) % K.old.length] : '',
      at = { old, place: loc.name },
      line = k => say(pick(L.w[k]), at);
    Object.assign(P.keeper, {
      title: dlg('titles.keeper'),
      hello: line('keeper'),
      bed: dlg('titles.bed', at)
    });
    Object.assign(P.winks, {
      title: dlg('titles.winks'),
      hello: line('winks'),
      rules: 'normal',
      stake: 6
    });
    Object.assign(P.dice, {
      title: dlg('titles.dice'),
      hello: line('dice'),
      stake: 6,
      hold: 18 + Math.floor(r() * 9)
    });
    Object.assign(P.smith, { title: dlg('titles.smith'), hello: line('smith') });
    P.ostler.title = dlg('titles.ostler');
    P.local1.title = P.local2.title = dlg('titles.local');
    const V = (stops[id] = { id, loc, land: loc.land, old, P, horse: pick(L.horses) });
    // the taproom's three and the smith talk as Albra's innkeepers do
    ExploreRoad.addInn(id, { map: id, loc: loc.id, inn: loc.name, ...P });
    return V;
  }
  function build(id, rects) {
    const V = village(id);
    if (!V) return null;
    return TownKit.village(rects, {
      id: mapOf(id),
      land: V.land,
      name: V.loc.name,
      danger: V.loc.danger
    }).toJSON();
  }

  // ── its people, painted from the hero figures as you walk in (three indoors, four out) ──
  async function prep(api, mapId) {
    const V = isVillage(mapOf(mapId)) && village(mapId);
    if (!V) return;
    const inside = String(mapId).startsWith('room:'),
      who = inside ? (/#/.test(mapId) ? ['keeper', 'winks', 'dice'] : []) : ROLES.slice(3);
    await Promise.all(
      who.map(async role => {
        const p = V.P[role];
        if (p.sprite) return;
        const d = await api.heroDef(p.look).catch(() => null);
        if (d) Object.assign(p, { sprite: d.sprite, face: d.face });
      })
    );
  }

  // ── the ostler and the locals (the others: js/explore_road.js) ──
  const knows = role => /^way_(ostler|local[12])$/.test(role);
  const here = (n, api) => {
    const V = village(api.mapId());
    return V ? V.P[n.role.slice(4)] : null;
  };
  const title = (n, api) => {
    const p = here(n, api);
    return p ? p.title + ' (' + p.name + ')' : null;
  };
  const sprite = (n, api) => (here(n, api) || {}).sprite || null;
  const face = (n, api) => (here(n, api) || {}).face || null;
  // the locals are in by dark (it's the rule in the Dominion, and sense anywhere)
  const absent = (n, api) => /local/.test(n.role) && api.night();
  const said = {};
  function talk(n, api) {
    const V = village(api.mapId()),
      p = here(n, api);
    if (!p) return false;
    const W = LANDS[V.land].w,
      at = { old: V.old, place: V.loc.name };
    if (n.role === 'way_ostler') {
      stable(api, title(n, api), V.horse, say(W.ostler[0], at));
      return true;
    }
    const L = W.locals,
      k = V.id + n.role,
      i = said[k] == null ? TownKit.hash(k) % L.length : (said[k] + 1) % L.length;
    said[k] = i;
    api.dialog(title(n, api), say(L[i], at));
    return true;
  }
  // a stable on the Mainland: a horse to buy, if you haven't one with you (Albra's stays in Gilden)
  function stable(api, t, name, hello) {
    const H = api.horse();
    if (H) return api.dialog(t, dlg('horse.have', { horse: H.name }));
    api.dialog(t, hello + '\n\n' + dlg('horse.offer', { horse: name, price: Money.say(HORSE) }), [
      {
        label: dlg('horse.buy', { horse: name, price: Money.short(HORSE) }),
        disabled: api.purse() < HORSE,
        fn: () => {
          api.addMoney(-HORSE);
          api.buyHorse({ name });
          api.save();
          api.toast(dlg('horse.bought', { horse: name }));
        }
      },
      { label: api.purse() < HORSE ? dlg('horse.short') : dlg('horse.no') }
    ]);
  }

  // the houses of a village, or of one of the country's towns: they only answer through the door (js/explore.js,
  // findDoors), the same house always the same
  function knock(land, mapId, o) {
    const L = LANDS[land];
    if (!L || /tavern/.test(o.lore || '') || /Smithy|forge/.test(o.kind)) return null;
    return {
      label: 'Knock',
      text: L.w.doors[TownKit.hash(mapId + Math.round(o.x) + ',' + Math.round(o.y)) % L.w.doors.length]
    };
  }

  window.ExploreVillages = {
    knock,
    use: f => (where = f),
    isVillage,
    has: (land, rects) => !!LANDS[land] && !!window.TownKit && TownKit.ready(rects, land),
    village,
    build,
    prep,
    knows,
    title,
    sprite,
    face,
    absent,
    talk,
    stable,
    placeholder: () => true
  };
})();
