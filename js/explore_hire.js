// ═══════════════════════════════════════════════════════════════════════
// ORCS FOR HIRE (the user's idea): plain orc fighters of any tribe, met where orcs drink, who'll join your party
// for a fee. No story and no regard: they're hirelings like the gleaners you rescue (js/explore.js, isCompanion),
// so they keep their wounds, never level, and one who falls is gone for good.
//   PLACES says where they stand and which tribes turn up; the Tuskholds' towns are to be added here as they're
//   built, each with mostly its own tribe (docs/tuskholds-design.md, "Orcs for hire"). Until then it's the Red
//   Wallow, where every tribe comes to watch the fights. Three at a time, new faces every FRESH game days.
// Words: dialogue/orcs-for-hire.md. State: quests.hires, {<map>: {d, took: [index, …]}}. Hooked into
// js/explore_folk.js's dispatcher and js/explore.js (onMap).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('orcs-for-hire'); // the words: dialogue/orcs-for-hire.md
  const HELLO = dlg.under('hello'), // by tribe
    TRADE = dlg.under('trade'),
    RANK = dlg.under('rank');
  const T = 64,
    FRESH = 3 * 24 * 60, // game minutes
    PRICE = [Money.s(20), Money.s(32), Money.s(50)], // by level (SURVIVAL_LEVELS: recruit, Veteran, Elite)
    LEVELS = [0, 0, 0, 1, 1, 2]; // how often each is about
  const KINDS = { fist: 'm', axe: 'f', net: 'm', great: 'm' },
    XANGAR = { fist: 'xg_brawler', axe: 'xg_berserker', net: 'xg_gladiator' }; // they have their own pictures
  const TRIBES = ['urth', 'xangar', 'kold', 'xanthus', 'nekro', 'nekrovamp', 'daimon'];
  const PLACES = {
    xangar_pit: {
      tribes: TRIBES,
      spots: [
        [15.4, 28.4],
        [16.7, 29.3],
        [17.9, 28.2]
      ]
    }
  };

  // the same three all through their few days, whoever looks
  function rng(seed) {
    let a = 2166136261;
    for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const turn = api => Math.floor(api.elapsed() / FRESH);
  function offers(map, d) {
    const P = PLACES[map],
      r = rng(map + ':' + d),
      pick = a => a[Math.floor(r() * a.length)],
      tribes = P.tribes.slice();
    return P.spots.map((at, i) => {
      // three different tribes, while there are enough to go round
      const tribe = tribes.length > 1 ? tribes.splice(Math.floor(r() * tribes.length), 1)[0] : tribes[0],
        kind = pick(Object.keys(tribe === 'xangar' ? XANGAR : KINDS)),
        level = pick(LEVELS);
      return {
        key: `hire_${map}_${d}_${i}`,
        base: tribe === 'xangar' ? XANGAR[kind] : `orc_${tribe}_${kind}`,
        name: Names.orc(tribe, KINDS[kind], r),
        tribe,
        kind,
        level,
        at
      };
    });
  }
  const state = (api, map) => {
    const q = api.quest('hires'),
      d = turn(api);
    if (!q[map] || q[map].d !== d) q[map] = { d, took: [] };
    return q[map];
  };

  let here = []; // who's standing about, set by onMap
  const at = n => here[+n.role.slice(9)];
  const knows = r => /^orc_hire_\d$/.test(r || '');
  const def = o => FIGHTER_DEFS[o.base] || {};
  const title = n => (at(n) ? at(n).name : '');
  const sprite = n => (at(n) ? def(at(n)).sprite : '');
  const face = n => (at(n) ? def(at(n)).face : '');
  const absent = (n, api) => {
    const o = at(n);
    return !o || state(api, api.mapId()).took.includes(+n.role.slice(9)) || api.withYou(o.key);
  };

  function onMap(api) {
    const map = api.mapId();
    if (!PLACES[map] || api.interior()) return;
    here = offers(map, state(api, map).d);
    here.forEach((o, i) =>
      api.addNpc({ role: 'orc_hire_' + i, x: o.at[0] * T, y: o.at[1] * T, scale: def(o).spriteHeight || 1 })
    );
  }

  function talk(n, api) {
    const o = at(n),
      f = def(o),
      price = PRICE[o.level],
      rank = RANK[['recruit', 'veteran', 'elite'][o.level]];
    const text =
      HELLO[o.tribe] +
      '\n\n' +
      TRADE[o.kind] +
      '\n\n' +
      dlg('terms.price', { price: Money.say(price), rank });
    const choices = [];
    if (api.partyFull()) choices.push({ label: dlg('terms.full'), disabled: true });
    else
      choices.push({
        label: dlg('terms.hire', { price: Money.short(price) }),
        disabled: api.purse() < price,
        fn: () => {
          api.addMoney(-price);
          state(api, api.mapId()).took.push(+n.role.slice(9));
          api.addAlly({ key: o.key, base: o.base, name: o.name, tribe: o.tribe, level: o.level });
          api.toast(dlg('terms.joins', { orc: o.name }));
          api.save();
        }
      });
    choices.push({ label: dlg('terms.not-today') });
    api.dialog(`${o.name}, ${f.title}`, text, choices);
  }

  window.ExploreHire = { knows, title, sprite, face, absent, talk, onMap, offers, PLACES, PRICE };
})();
