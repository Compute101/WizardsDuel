// Your party on the map (docs/companions-design.md, step 2): what your companions say when you talk to them.
// js/explore.js draws them following you and calls ExploreParty.talk(ally, ctx) when you tap one (or 💬 in the
// satchel). A companion says, in order: how they are if Wounded, else a word on the last big thing you did that
// they haven't spoken of yet (a deed, noted by explore.js: graduating, a crew broken, the Moriquende's ending,
// the Delve's name, Ashgrove), else a line about where you are (by place kind, placeKind). Hirelings (gleaners,
// the lent badger) have a few lines of their own. {name} is your wizard's name, {me} the speaker's.
// Companion-to-companion banter (step 7) and regard (step 6) are in js/companion_talk.js.
(function () {
  const dlg = Dialogue.book('party'); // the words: dialogue/party.md
  // what sort of place a map is: a room counts as its map, except the inns and taverns
  const KIND_OF = {
    wrenford: 'wrenford',
    hollowmere: 'hollowmere',
    corvanthe_road: 'road',
    inn_eynham: 'road',
    inn_lantern: 'road',
    inn_copperhythe: 'road',
    inn_chepstead: 'road',
    cindergate: 'ruins',
    heights: 'ruins',
    spirewatch: 'ruins',
    collegium: 'ruins',
    drowned_quarter: 'drowned',
    quarry_ward: 'ruins',
    frostmarket: 'ruins',
    gloamside: 'ruins',
    crucible: 'wound',
    drift: 'wound',
    conductory: 'wound',
    old_schools: 'wound',
    sunken_harbour: 'drowned',
    deep_cut: 'wound',
    winter_fair: 'wound',
    necropolis: 'wound',
    elfhome: 'elfhome',
    gilden: 'gilden',
    anvilmoot: 'anvilmoot'
  };
  const TAVERNS = ['tavern', 'inn', 'wrenInn', 'wayInn', 'safehouse'];
  // where a kind with no lines of its own falls back to
  const FALLBACK = { drowned: 'ruins', wound: 'ruins', tavern: 'any', road: 'any' };
  function placeKind(map) {
    if (!map) return 'any';
    if (map.interior && TAVERNS.includes(map.type)) return 'tavern';
    const id = String(map.id || '')
      .replace(/^room:/, '')
      .split(/[#/]/)[0];
    if (id.startsWith('wood:')) return 'elfhome'; // the walkable Moriquende
    if (KIND_OF[id]) return KIND_OF[id];
    if (/^(tusk_|hallow_|spine_)/.test(id)) return 'march';
    return 'any';
  }

  // ── the companions' lines ──
  const LINES = {
    sylvara: {
      wounded: dlg.list('LINES.sylvara.wounded'),
      any: dlg.list('LINES.sylvara.any'),
      wrenford: dlg.list('LINES.sylvara.wrenford'),
      hollowmere: dlg.list('LINES.sylvara.hollowmere'),
      road: dlg.list('LINES.sylvara.road'),
      ruins: dlg.list('LINES.sylvara.ruins'),
      wound: dlg.list('LINES.sylvara.wound'),
      drowned: dlg.list('LINES.sylvara.drowned'),
      elfhome: dlg.list('LINES.sylvara.elfhome'),
      gilden: dlg.list('LINES.sylvara.gilden'),
      anvilmoot: dlg.list('LINES.sylvara.anvilmoot'),
      tavern: dlg.list('LINES.sylvara.tavern'),
      march: dlg.list('LINES.sylvara.march')
    },
    durin: {
      wounded: dlg.list('LINES.durin.wounded'),
      any: dlg.list('LINES.durin.any'),
      wrenford: dlg.list('LINES.durin.wrenford'),
      hollowmere: dlg.list('LINES.durin.hollowmere'),
      road: dlg.list('LINES.durin.road'),
      ruins: dlg.list('LINES.durin.ruins'),
      wound: dlg.list('LINES.durin.wound'),
      elfhome: dlg.list('LINES.durin.elfhome'),
      gilden: dlg.list('LINES.durin.gilden'),
      anvilmoot: dlg.list('LINES.durin.anvilmoot'),
      tavern: dlg.list('LINES.durin.tavern'),
      march: dlg.list('LINES.durin.march')
    },
    partner: {
      wounded: dlg.list('LINES.partner.wounded'),
      any: dlg.list('LINES.partner.any'),
      wrenford: dlg.list('LINES.partner.wrenford'),
      hollowmere: dlg.list('LINES.partner.hollowmere'),
      road: dlg.list('LINES.partner.road'),
      ruins: dlg.list('LINES.partner.ruins'),
      wound: dlg.list('LINES.partner.wound'),
      drowned: dlg.list('LINES.partner.drowned'),
      elfhome: dlg.list('LINES.partner.elfhome'),
      gilden: dlg.list('LINES.partner.gilden'),
      anvilmoot: dlg.list('LINES.partner.anvilmoot'),
      tavern: dlg.list('LINES.partner.tavern'),
      march: dlg.list('LINES.partner.march')
    },
    thessaly: {
      wounded: dlg.list('LINES.thessaly.wounded'),
      any: dlg.list('LINES.thessaly.any'),
      wrenford: dlg.list('LINES.thessaly.wrenford'),
      hollowmere: dlg.list('LINES.thessaly.hollowmere'),
      road: dlg.list('LINES.thessaly.road'),
      ruins: dlg.list('LINES.thessaly.ruins'),
      wound: dlg.list('LINES.thessaly.wound'),
      drowned: dlg.list('LINES.thessaly.drowned'),
      elfhome: dlg.list('LINES.thessaly.elfhome'),
      gilden: dlg.list('LINES.thessaly.gilden'),
      anvilmoot: dlg.list('LINES.thessaly.anvilmoot'),
      tavern: dlg.list('LINES.thessaly.tavern'),
      march: dlg.list('LINES.thessaly.march')
    },
    // the Front Lines' companions (step 5): each act's ending decides who walks on with you
    fl_speaker: {
      wounded: dlg.list('LINES.fl_speaker.wounded'),
      any: dlg.list('LINES.fl_speaker.any'),
      march: dlg.list('LINES.fl_speaker.march')
    },
    red_tusk: {
      wounded: dlg.list('LINES.red_tusk.wounded'),
      any: dlg.list('LINES.red_tusk.any')
    },
    // Albra's named fighters (js/explore_fighters.js)
    kazt: {
      wounded: dlg.list('LINES.kazt.wounded'),
      any: dlg.list('LINES.kazt.any'),
      wrenford: dlg.list('LINES.kazt.wrenford'),
      hollowmere: dlg.list('LINES.kazt.hollowmere'),
      road: dlg.list('LINES.kazt.road'),
      ruins: dlg.list('LINES.kazt.ruins'),
      elfhome: dlg.list('LINES.kazt.elfhome'),
      gilden: dlg.list('LINES.kazt.gilden'),
      anvilmoot: dlg.list('LINES.kazt.anvilmoot'),
      tavern: dlg.list('LINES.kazt.tavern')
    },
    ponn: {
      wounded: dlg.list('LINES.ponn.wounded'),
      any: dlg.list('LINES.ponn.any'),
      wrenford: dlg.list('LINES.ponn.wrenford'),
      hollowmere: dlg.list('LINES.ponn.hollowmere'),
      road: dlg.list('LINES.ponn.road'),
      ruins: dlg.list('LINES.ponn.ruins'),
      elfhome: dlg.list('LINES.ponn.elfhome'),
      gilden: dlg.list('LINES.ponn.gilden'),
      anvilmoot: dlg.list('LINES.ponn.anvilmoot'),
      tavern: dlg.list('LINES.ponn.tavern'),
      march: dlg.list('LINES.ponn.march')
    },
    iestyn: {
      wounded: dlg.list('LINES.iestyn.wounded'),
      any: dlg.list('LINES.iestyn.any'),
      wrenford: dlg.list('LINES.iestyn.wrenford'),
      hollowmere: dlg.list('LINES.iestyn.hollowmere'),
      road: dlg.list('LINES.iestyn.road'),
      ruins: dlg.list('LINES.iestyn.ruins'),
      elfhome: dlg.list('LINES.iestyn.elfhome'),
      gilden: dlg.list('LINES.iestyn.gilden'),
      anvilmoot: dlg.list('LINES.iestyn.anvilmoot'),
      tavern: dlg.list('LINES.iestyn.tavern')
    },
    my_badger: {
      wounded: dlg.list('LINES.my_badger.wounded'),
      any: dlg.list('LINES.my_badger.any'),
      wrenford: dlg.list('LINES.my_badger.wrenford'),
      ruins: dlg.list('LINES.my_badger.ruins'),
      elfhome: dlg.list('LINES.my_badger.elfhome'),
      anvilmoot: dlg.list('LINES.my_badger.anvilmoot'),
      tavern: dlg.list('LINES.my_badger.tavern')
    },
    fl_warden: {
      wounded: dlg.list('LINES.fl_warden.wounded'),
      any: dlg.list('LINES.fl_warden.any'),
      march: dlg.list('LINES.fl_warden.march')
    },
    mal: {
      wounded: dlg.list('LINES.mal.wounded'),
      any: dlg.list('LINES.mal.any'),
      march: dlg.list('LINES.mal.march')
    },
    frederick: {
      wounded: dlg.list('LINES.frederick.wounded'),
      any: dlg.list('LINES.frederick.any'),
      march: dlg.list('LINES.frederick.march')
    },
    fl_staffmaker: {
      wounded: dlg.list('LINES.fl_staffmaker.wounded'),
      any: dlg.list('LINES.fl_staffmaker.any'),
      march: dlg.list('LINES.fl_staffmaker.march')
    },
    fl_hedgewitch: {
      wounded: dlg.list('LINES.fl_hedgewitch.wounded'),
      any: dlg.list('LINES.fl_hedgewitch.any'),
      march: dlg.list('LINES.fl_hedgewitch.march')
    },
    fl_corra: {
      wounded: dlg.list('LINES.fl_corra.wounded'),
      any: dlg.list('LINES.fl_corra.any'),
      march: dlg.list('LINES.fl_corra.march')
    },
    fl_sergeant: {
      wounded: dlg.list('LINES.fl_sergeant.wounded'),
      any: dlg.list('LINES.fl_sergeant.any'),
      march: dlg.list('LINES.fl_sergeant.march')
    }
  };

  // what each companion says about the last big thing you did (deeds noted by js/explore.js). Only deeds
  // that can come after they join: Sylvara joins at the forest's song ending and Durin at a Hold of Renown,
  // both after Finals, so neither speaks of graduating or of Ashgrove; Wil / Nell join at Ashgrove.
  const DEEDS = {
    kazt: {
      crew: dlg('DEEDS.kazt.crew'),
      graduate: dlg('DEEDS.kazt.graduate'),
      joined_ponn: dlg('DEEDS.kazt.joined_ponn')
    },
    ponn: {
      crew: dlg('DEEDS.ponn.crew'),
      graduate: dlg('DEEDS.ponn.graduate'),
      joined_kazt: dlg('DEEDS.ponn.joined_kazt')
    },
    iestyn: {
      crew: dlg('DEEDS.iestyn.crew'),
      graduate: dlg('DEEDS.iestyn.graduate'),
      forest_song: dlg('DEEDS.iestyn.forest_song')
    },
    sylvara: {
      crew: dlg('DEEDS.sylvara.crew'),
      forest_song: dlg('DEEDS.sylvara.forest_song'),
      mine_2: dlg('DEEDS.sylvara.mine_2'),
      mine_3: dlg('DEEDS.sylvara.mine_3'),
      thessaly_return: dlg('DEEDS.sylvara.thessaly_return'),
      thessaly_ledger: dlg('DEEDS.sylvara.thessaly_ledger'),
      thessaly_chair: dlg('DEEDS.sylvara.thessaly_chair'),
      dur_bones: dlg('DEEDS.sylvara.dur_bones'),
      dur_kael: dlg('DEEDS.sylvara.dur_kael'),
      dur_burnt: dlg('DEEDS.sylvara.dur_burnt')
    },
    durin: {
      syl_unbinding: dlg('DEEDS.durin.syl_unbinding'),
      syl_burnt: dlg('DEEDS.durin.syl_burnt'),
      syl_bound: dlg('DEEDS.durin.syl_bound'),
      crew: dlg('DEEDS.durin.crew'),
      forest_song: dlg('DEEDS.durin.forest_song'),
      forest_endures: dlg('DEEDS.durin.forest_endures'),
      mine_2: dlg('DEEDS.durin.mine_2'),
      mine_3: dlg('DEEDS.durin.mine_3'),
      thessaly_return: dlg('DEEDS.durin.thessaly_return'),
      thessaly_ledger: dlg('DEEDS.durin.thessaly_ledger'),
      thessaly_chair: dlg('DEEDS.durin.thessaly_chair')
    },
    thessaly: {
      dur_bones: dlg('DEEDS.thessaly.dur_bones'),
      dur_kael: dlg('DEEDS.thessaly.dur_kael'),
      dur_burnt: dlg('DEEDS.thessaly.dur_burnt'),
      syl_unbinding: dlg('DEEDS.thessaly.syl_unbinding'),
      syl_burnt: dlg('DEEDS.thessaly.syl_burnt'),
      syl_bound: dlg('DEEDS.thessaly.syl_bound'),
      graduate: dlg('DEEDS.thessaly.graduate'),
      crew: dlg('DEEDS.thessaly.crew'),
      forest_song: dlg('DEEDS.thessaly.forest_song'),
      forest_endures: dlg('DEEDS.thessaly.forest_endures'),
      forest_fallen: dlg('DEEDS.thessaly.forest_fallen'),
      mine_2: dlg('DEEDS.thessaly.mine_2'),
      mine_3: dlg('DEEDS.thessaly.mine_3'),
      ashgrove: dlg('DEEDS.thessaly.ashgrove'),
      thessaly_return: dlg('DEEDS.thessaly.thessaly_return'),
      thessaly_ledger: dlg('DEEDS.thessaly.thessaly_ledger'),
      thessaly_chair: dlg('DEEDS.thessaly.thessaly_chair')
    },
    partner: {
      dur_bones: dlg('DEEDS.partner.dur_bones'),
      dur_kael: dlg('DEEDS.partner.dur_kael'),
      dur_burnt: dlg('DEEDS.partner.dur_burnt'),
      syl_unbinding: dlg('DEEDS.partner.syl_unbinding'),
      syl_burnt: dlg('DEEDS.partner.syl_burnt'),
      syl_bound: dlg('DEEDS.partner.syl_bound'),
      graduate: dlg('DEEDS.partner.graduate'),
      crew: dlg('DEEDS.partner.crew'),
      forest_song: dlg('DEEDS.partner.forest_song'),
      forest_fallen: dlg('DEEDS.partner.forest_fallen'),
      mine_2: dlg('DEEDS.partner.mine_2'),
      mine_3: dlg('DEEDS.partner.mine_3'),
      ashgrove: dlg('DEEDS.partner.ashgrove'),
      thessaly_return: dlg('DEEDS.partner.thessaly_return'),
      thessaly_ledger: dlg('DEEDS.partner.thessaly_ledger'),
      thessaly_chair: dlg('DEEDS.partner.thessaly_chair'),
      clemency: dlg('DEEDS.partner.clemency')
    }
  };

  // hirelings: a few lines of their own
  const HIRELINGS = {
    hold_badger: dlg.list('HIRELINGS.hold_badger'),
    any: dlg.list('HIRELINGS.any')
  };

  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fill = (s, c) => s.replace(/\{name\}/g, c.name || 'wizard').replace(/\{me\}/g, c.me || '');
  // a line for this ally. ctx: {map, name, deeds (newest last), isCompanion}. Marks the deed it spoke of.
  // a companion found waiting at a home (step 3): glad to see you, or happy where they are
  const WAITING = {
    sylvara: dlg.list('WAITING.sylvara'),
    durin: dlg.list('WAITING.durin'),
    partner: dlg.list('WAITING.partner'),
    thessaly: dlg.list('WAITING.thessaly'),
    fl_speaker: dlg.list('WAITING.fl_speaker'),
    fl_warden: dlg.list('WAITING.fl_warden'),
    mal: dlg.list('WAITING.mal'),
    frederick: dlg.list('WAITING.frederick'),
    fl_staffmaker: dlg.list('WAITING.fl_staffmaker'),
    fl_hedgewitch: dlg.list('WAITING.fl_hedgewitch'),
    fl_corra: dlg.list('WAITING.fl_corra'),
    red_tusk: dlg.list('WAITING.red_tusk'),
    kazt: dlg.list('WAITING.kazt'),
    ponn: dlg.list('WAITING.ponn'),
    iestyn: dlg.list('WAITING.iestyn'),
    my_badger: dlg.list('WAITING.my_badger'),
    fl_sergeant: dlg.list('WAITING.fl_sergeant')
  };
  function talk(al, ctx) {
    if (
      ctx.waiting &&
      WAITING[al.key] &&
      !(ctx.deeds || []).some(d => !(al.heard || []).includes(d) && (DEEDS[al.key] || {})[d])
    ) {
      let s = pick(WAITING[al.key]);
      while (WAITING[al.key].length > 1 && s === al.lastLine) s = pick(WAITING[al.key]);
      al.lastLine = s;
      return fill(s, { name: ctx.name, me: al.name });
    }
    const c = { name: ctx.name, me: al.name };
    const L = LINES[al.key];
    if (!L || !ctx.isCompanion) {
      const H = HIRELINGS[al.key] || HIRELINGS.any;
      return fill(pick(H), c);
    }
    if (al.wounded) return fill(pick(L.wounded), c);
    // the newest deed they haven't spoken of
    al.heard = al.heard || [];
    const D = DEEDS[al.key] || {};
    const fresh = (ctx.deeds || []).filter(d => !al.heard.includes(d));
    if (fresh.length) {
      fresh.forEach(d => al.heard.push(d));
      for (let i = fresh.length - 1; i >= 0; i--) if (D[fresh[i]]) return fill(D[fresh[i]], c);
    }
    let k = placeKind(ctx.map);
    while (k !== 'any' && !L[k]) k = FALLBACK[k] || 'any';
    // a place line, now and then a general one, and never the same as last time
    const pool = (L[k] || []).concat(Math.random() < 0.3 || k === 'any' ? L.any : []);
    let s = pick(pool);
    if (pool.length > 1) while (s === al.lastLine) s = pick(pool);
    al.lastLine = s;
    return fill(s, c);
  }

  // Thessaly's bodyguards (they follow her everywhere and fight as her bodyguards; js/explore.js draws them
  // behind her and calls guardTalk when you tap one). They're paid late, docked for everything, and grumble.
  const GUARD_LINES = {
    brask: dlg.list('GUARD_LINES.brask'),
    oddny: dlg.list('GUARD_LINES.oddny')
  };
  // after Thessaly's quest (js/explore_thessaly.js): you paid their back wages yourself, or she paid and fined them
  const GUARD_PAID = {
    brask: dlg.list('GUARD_PAID.brask'),
    oddny: dlg.list('GUARD_PAID.oddny')
  };
  const GUARD_FINED = {
    brask: dlg.list('GUARD_FINED.brask'),
    oddny: dlg.list('GUARD_FINED.oddny')
  };
  function guardTalk(key, ctx) {
    const set = ctx.wages === 'you' ? GUARD_PAID : ctx.wages === 'her' ? GUARD_FINED : GUARD_LINES;
    return fill(pick(set[key] || GUARD_LINES[key] || GUARD_LINES.brask), { name: ctx.name, me: '' });
  }
  // ready for a lesson (docs/companion-growth-design.md, step 2): what they say first when you talk to them
  const READY = {
    sylvara: dlg.list('READY.sylvara'),
    durin: dlg.list('READY.durin'),
    thessaly: dlg.list('READY.thessaly'),
    partner: dlg.list('READY.partner'),
    any: dlg.list('READY.any')
  };
  function ready(al, ctx) {
    return fill(pick(READY[al.key] || READY.any), { name: ctx.name, me: al.name });
  }
  window.ExploreParty = { talk, ready, guardTalk, placeKind, LINES, DEEDS, GUARD_LINES };
})();
