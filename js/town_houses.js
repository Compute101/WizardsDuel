// ═══════════════════════════════════════════════════════════════════════
// TOWN HOUSES: what every town's hand-made houses share (docs/houses-design.md). A town's own script lays its
// houses out and tells its stories (js/anvilmoot_houses.js, js/gilden_houses.js) and gets the rest from
// TownHouses.make(o): the doors, who's in by the clock, painting its people, and helping yourself.
//   o.town      the map's id; o.tag its `read` entries' lore prefix; o.quest where its state is kept
//   o.HOUSES    id → {at: [tile x, y] of its front, name, label, size, pieces, who, decor, board, read, …}
//   o.PEOPLE    role → {home, name, title, sex, age, fig, robe, hair, hours: [[from, to]], h, src, …}
//   o.fronts    which map pieces are its fronts; o.race the painted figures' race; o.elem its doors' element
//   o.words     the lines for taking things: {asleep, nobody, took, sorry, …} (functions of what's filled in)
//   o.minds(role)  false for somebody who doesn't mind the silver; o.shame(api) what being shameless costs you
// js/explore.js, js/explore_rooms.js, js/explore_folk.js and js/explore_kids.js ask TownHouses, never a town.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const T = 64,
    DAY = 24 * 60;
  const SEEN = { awake: 0.75, thessaly: 0.5, asleep: 0.25, out: 0.08 }; // the odds you're caught taking something
  const LIGHT = 0.6; // … times this once you've passed at Miss Pinchbeck's (js/gilden_houses.js)
  const WARY = 3; // things gone before somebody comes about them
  const BAR = 2 * DAY; // how long somebody you robbed to their face won't have you in
  const first = s => s.split(' ')[0];
  const towns = [];

  function make(o) {
    const { town, HOUSES, PEOPLE, words: W } = o,
      art = {},
      room = 'room:' + town + '#h_';
    let A = null; // folkApi, from the first prep: layout() is asked for by the room builder, which hasn't one
    const Q = api => {
      const q = api.quest(o.quest);
      if (!q.took) Object.assign(q, { took: {}, bar: {}, unseen: [], met: {} });
      return q;
    };
    const houseOf = api => {
      const id = String(api.mapId() || '');
      return id.startsWith(room) ? id.slice(room.length) : null;
    };
    const upAt = (p, h) => p.hours.some(([a, b]) => h >= a && h < b);
    // up and in / asleep in the back / out
    function whereIs(role, api) {
      const p = PEOPLE[role],
        h = api.clock() / 60;
      if (upAt(p, h)) return 'in';
      return h >= 21 || h < 7 || p.sleepsLate ? 'asleep' : 'out';
    }
    const folkOf = id => HOUSES[id].who.map(w => w[0]).filter(r => PEOPLE[r]);
    const owners = id => folkOf(id).filter(r => !o.minds || o.minds(r));

    // ── doors (js/explore.js, findDoors): each on the front nearest its `at`, or on `at` itself if it's `hidden` ──
    function doors(api, objs) {
      if (api.mapId() !== town) return [];
      const fronts = objs.filter(x => o.fronts.test(x.kind)),
        out = [];
      for (const [id, H] of Object.entries(HOUSES)) {
        if (H.shown && !H.shown(Q(api), api)) continue;
        const at = { x: H.at[0] * T, y: H.at[1] * T },
          d = H.hidden
            ? at
            : fronts.sort(
                (a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)
              )[0];
        if (!d || Math.hypot(d.x - at.x, d.y - at.y) > 2 * T) continue;
        out.push({
          x: d.x,
          y: d.y + 14,
          obj: H.hidden ? undefined : d,
          label: (H.labelNow && H.labelNow(Q(api))) || H.label || 'Knock at a house',
          spec: spec(id, d)
        });
      }
      return out;
    }
    const spec = (id, d) => ({
      id: room + id,
      home: id,
      town,
      base: 'hall',
      outside: { map: town, x: d.x, y: d.y + 6 },
      el: o.elem || 'earth',
      depth: 0,
      city: false,
      ruined: false,
      fixed: 'home',
      wizards: [],
      safe: true
    });
    // another house's room, for a way in that isn't its door
    const specOf = (api, id) => spec(id, { x: HOUSES[id].at[0] * T, y: HOUSES[id].at[1] * T });
    // the room as it is now, for js/explore_rooms.js: the layout less what's been taken, and the stories' marks
    function layout(id) {
      const H = HOUSES[id];
      if (!H || !A) return H;
      const q = Q(A),
        L = Object.assign({}, H, {
          pieces: H.pieces.filter(p => !(p[3] && q.took[id + ':' + p[3]])),
          who: H.who.slice(),
          decor: (H.decor || []).slice()
        });
      if (o.marks) o.marks(id, L, q, A);
      return L;
    }

    // ── people: painted hero figures with their magic and staff heads taken off (`plain`), or a picture (`src`) ──
    async function paint(role) {
      const p = PEOPLE[role],
        E = window.ExploreHero;
      if (!p || art[role]) return;
      const real = p.ghost && PHreal(role, 'real');
      if (real) {
        const f = PHreal(role, 'realFace');
        art[role] = { sprite: await pale(real), face: f && (await pale(f)) };
        return;
      }
      if (p.src) {
        art[role] = { sprite: p.src, face: p.faceSrc };
        return;
      }
      if (!E) return;
      const d = await E.def({
        name: p.name,
        sex: p.sex === 'f' ? 'f' : 'm',
        race: p.race || o.race,
        age: p.age,
        fig: p.fig,
        robe: p.robe,
        trim: p.trim || o.trim || 'Bone',
        hair: p.hair,
        skin: p.skin || 'Natural',
        eyes: p.eyes || 'Grey',
        staff: 'Oak',
        elem: o.elem || 'earth',
        plain: true
      });
      art[role] = { sprite: d.sprite, face: d.face };
      if (p.ghost) art[role] = { sprite: await pale(d.sprite), face: await pale(d.face) };
    }
    // somebody who isn't altogether there: blue-white, and you can see the wall through them
    async function pale(src) {
      const im = new Image();
      im.src = src;
      await im.decode();
      const c = document.createElement('canvas');
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      const x = c.getContext('2d');
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height),
        p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const l = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11;
        p[i] = 60 + l * 0.6;
        p[i + 1] = 90 + l * 0.65;
        p[i + 2] = 120 + l * 0.6;
        // thinner toward the feet
        p[i + 3] *= 0.72 * (1 - 0.6 * Math.max(0, (i / 4 / c.width / c.height - 0.6) / 0.4));
      }
      x.putImageData(d, 0, 0);
      return c.toDataURL('image/png');
    }
    async function prep(api, mapId) {
      A = api;
      const id = String(mapId);
      if (o.prep) await o.prep(api, id);
      if (!id.startsWith(room)) return;
      const h = id.slice(room.length);
      if (!HOUSES[h]) return;
      const who = folkOf(h).concat(HOUSES[h].also || []);
      if (window.Placeholders) await Placeholders.probe(who).catch(() => {});
      for (const r of who) await paint(r).catch(e => console.warn('house', r, e));
    }
    const PHreal = (role, f) => (window.Placeholders && Placeholders[f] && Placeholders[f](role)) || null;
    const sprite = role =>
      (!PEOPLE[role].ghost && PHreal(role, 'real')) || (art[role] || {}).sprite || o.standIn;
    const face = role => (!PEOPLE[role].ghost && PHreal(role, 'realFace')) || (art[role] || {}).face || null;
    const placeholder = n => !!(window.Placeholders && Placeholders.standing(n.role));
    const title = role => PEOPLE[role].title || PEOPLE[role].name;

    // ── coming in: who's up, and whether they'll have you ── (true if they won't)
    const out = (api, id) => api.go(town, [HOUSES[id].at[0] * T, HOUSES[id].at[1] * T + 40]);
    function arrive(api) {
      A = api;
      const id = houseOf(api),
        q = Q(api);
      if (api.kid()) return false;
      if (id && owners(id).length) {
        const up = owners(id).find(r => whereIs(r, api) === 'in');
        if (up && q.bar[id] > api.elapsed()) {
          api.dialog(PEOPLE[up].name, W.barred({ who: first(PEOPLE[up].name) }), [
            { label: W.out(), fn: () => out(api, id) }
          ]);
          return true;
        }
        if (!up) api.toast(owners(id).some(r => whereIs(r, api) === 'asleep') ? W.asleep(id) : W.nobody(id));
      }
      if (api.mapId() === town && q.unseen.length >= WARY) reckoning(api, q);
      return false;
    }
    // what's gone missing is noticed, and somebody comes about it, once the way in has settled
    function reckoning(api, q) {
      const worth = q.unseen.reduce((a, n) => a + n, 0) * 2,
        n = q.unseen.length;
      q.unseen = [];
      api.save();
      setTimeout(() => {
        if (api.mapId() !== town || api.busy() || api.dialogOpen()) {
          q.unseen = q.unseen.concat(Array(n).fill(worth / 2 / n));
          return;
        }
        api.dialog(o.guard, W.fine({ n: String(n), price: Money.say(worth) }), [
          {
            label: W.finePay({ price: Money.short(worth) }),
            disabled: api.purse() < worth,
            fn: () => {
              api.addMoney(-worth);
              api.save();
              api.dialog(o.guard, W.finePaid());
            }
          },
          {
            label: W.fineDeny(),
            fn: () => {
              if (o.shame) o.shame(api);
              api.save();
              api.dialog(o.guard, W.fineDenied());
            }
          }
        ]);
      }, 900);
    }

    // ── helping yourself: `R` is the thing's `read` entry, [title, text, {d: pennies | potion: n, free}] ──
    function takeIt(obj, api, id, key, R) {
      const q = Q(api),
        loot = R[2],
        worth = loot.d || Money.s(9),
        what = loot.d ? Money.say(loot.d) : 'a potion';
      const get = () => {
        q.took[id + ':' + key] = true;
        if (loot.d) api.addMoney(loot.d);
        if (loot.potion) api.addPotions(loot.potion);
        api.removeObj(obj);
      };
      if (loot.free) {
        get();
        api.toast('+' + what);
        api.save();
        return;
      }
      if (q.thiefDay !== Math.floor(api.elapsed() / DAY)) {
        q.thiefDay = Math.floor(api.elapsed() / DAY);
        api.approve('theft'); // once a day: they've said what they think
      }
      const folk = owners(id),
        all = folkOf(id),
        up = folk.find(r => whereIs(r, api) === 'in') || all.find(r => whereIs(r, api) === 'in'),
        abed = folk.find(r => whereIs(r, api) === 'asleep'),
        tw = api.withYou('thessaly'),
        odds =
          (up ? (tw ? SEEN.thessaly : SEEN.awake) : abed ? SEEN.asleep : SEEN.out) *
          (api.quest('houses').light ? LIGHT : 1);
      if (Math.random() >= odds) {
        get();
        q.unseen.push(worth);
        api.toast(W.took({ what }));
        api.save();
        return;
      }
      const role = up || abed || folk[0] || all[0],
        who = first(PEOPLE[role].name),
        say = (t, ch) => api.dialog(PEOPLE[role].name, t, ch || []);
      const ch = [
        { label: W.sorry(), fn: () => say(W.sorrySaid({ who })) },
        {
          label: W.pay({ price: Money.short(worth * 2) }),
          disabled: api.purse() < worth * 2,
          fn: () => {
            api.addMoney(-worth * 2);
            if (loot.potion) api.addPotions(loot.potion);
            q.took[id + ':' + key] = true;
            api.removeObj(obj);
            api.save();
            say(W.paid({ who }));
          }
        },
        {
          label: W.keep(),
          fn: () => {
            get();
            q.bar[id] = api.elapsed() + BAR;
            if (o.shame) o.shame(api);
            api.toast(W.kept());
            api.save();
            out(api, id);
          }
        }
      ];
      if (tw)
        ch.splice(2, 0, {
          label: W.thessaly(),
          fn: () => say(Math.random() < 0.6 ? W.thessalyWins({ who }) : W.thessalyLoses({ who }))
        });
      say((up ? W.caught : abed ? W.caughtAsleep : W.caughtStreet)({ who }), ch);
    }
    // a thing you can only read, or read and take
    function read(obj, api, id, key) {
      const R = HOUSES[id].read[key];
      if (R[2])
        api.dialog(R[0], R[1], [
          { label: W.take(), fn: () => takeIt(obj, api, id, key, R) },
          { label: W.leaveIt() }
        ]);
      else api.dialog(R[0], R[1]);
      return true;
    }
    // the room as it is now, with you standing where you were
    function rebuild(api) {
      const w = api.wizPos();
      return api.go(api.mapId(), [w.x, w.y]);
    }
    return {
      Q,
      houseOf,
      whereIs,
      folkOf,
      doors,
      specOf,
      layout,
      paint,
      prep,
      sprite,
      face,
      placeholder,
      title,
      out,
      arrive,
      read,
      rebuild
    };
  }

  const each = (f, a) => towns.map(t => t[f] && t[f](...a));
  window.TownHouses = {
    make,
    SEEN,
    first,
    add: t => towns.push(t), // a town's finished script: {town, doors, layout, prep, onMap, knows, talk, …}
    of: town => towns.find(t => t.town === town),
    layout: spec => {
      const t = towns.find(t => t.town === (spec.town || 'anvilmoot')); // a save from before there were others
      return Object.assign({ tag: t.tag, scaleOf: t.scaleOf }, t.layout(spec.home));
    },
    all: towns,
    // a front nobody's behind: {label, text} said through the door
    knock: (town, obj) => {
      const t = towns.find(t => t.town === town);
      return (t && t.knock && t.knock(obj)) || null;
    },
    doors: (api, objs) => each('doors', [api, objs]).flat().filter(Boolean),
    prep: async (api, id) => {
      for (const t of towns)
        if (id === t.town || id.startsWith('room:' + t.town + '#')) await t.prep(api, id);
    },
    onMap: api => each('onMap', [api]),
    kidInspect: (o, api) => towns.some(t => t.kidInspect(o, api)),
    kidChoices: (n, api) => each('kidChoices', [n, api]).flat().filter(Boolean),
    interrupts: (n, api) => towns.some(t => t.interrupts(n, api)),
    journal: api => each('journal', [api]).filter(Boolean).join('\n')
  };
})();
