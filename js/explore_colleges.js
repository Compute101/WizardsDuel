// ═══════════════════════════════════════════════════════════════════
//  EXPLORE COLLEGES: Wrenford's colleges, who belongs to which, your own college, and the lecturers'
//  rooms (the user: "when I was at Oxford your college was a big part of your identity, so every scholar
//  should have a college"; and the lecturers should be about the town as people once you've graduated).
//   - COLLEGES: Founders', Orrin, Lantern (they take students) and All Absent (Fellows only).
//   - MEMBERS: the college of every scholar in Wrenford, by role. Your tutorial partner is in yours.
//     ExploreFolk.title adds it to their name ("Mr Quill, Orrin"), and the first time you speak to each
//     scholar they say something about your college and theirs (meet).
//   - Your college: quests.wren.college, chosen when you matriculate (or sit Finals) with Dr Penhallow
//     (choose). Your rooms are up a staircase in its quad: a bed, free (room type collegeRoom).
//   - The lecturers' rooms (DONS): once you've graduated, each of the eight lecturers of the Year is in
//     their rooms in their college (room type donRooms, role don_<element>): talk about their element's
//     district of Corvanthe, and a commission (bring them spill of their element, once, for a fee).
//  Hooked into ExploreFolk's people (knows / title / sprite / face / talk / absent), explore.js's doors
//  (doors) and the guides (fellows).
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('colleges'); // the words: dialogue/colleges.md

  const T = 64;
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);
  const Year = () => window.ExploreYear || null;

  const COLLEGES = {
    founders: {
      name: "Founders' College",
      short: "Founders'",
      students: true,
      pitch: dlg('COLLEGES.founders.pitch'),
      // what Founders' scholars say to a member of each college, the first time you speak
      to: {
        founders: dlg('COLLEGES.founders.to.founders'),
        orrin: dlg('COLLEGES.founders.to.orrin'),
        lantern: dlg('COLLEGES.founders.to.lantern'),
        none: dlg('COLLEGES.founders.to.none')
      }
    },
    orrin: {
      name: 'Orrin College',
      short: 'Orrin',
      students: true,
      pitch: dlg('COLLEGES.orrin.pitch'),
      to: {
        founders: dlg('COLLEGES.orrin.to.founders'),
        orrin: dlg('COLLEGES.orrin.to.orrin'),
        lantern: dlg('COLLEGES.orrin.to.lantern'),
        none: dlg('COLLEGES.orrin.to.none')
      }
    },
    lantern: {
      name: 'Lantern College',
      short: 'Lantern',
      students: true,
      pitch: dlg('COLLEGES.lantern.pitch'),
      to: {
        founders: dlg('COLLEGES.lantern.to.founders'),
        orrin: dlg('COLLEGES.lantern.to.orrin'),
        lantern: dlg('COLLEGES.lantern.to.lantern'),
        none: dlg('COLLEGES.lantern.to.none')
      }
    },
    absent: {
      name: 'All Absent College',
      short: 'All Absent',
      students: false,
      pitch: dlg('COLLEGES.absent.pitch'),
      to: {
        founders: dlg('COLLEGES.absent.to.founders'),
        orrin: dlg('COLLEGES.absent.to.orrin'),
        lantern: dlg('COLLEGES.absent.to.lantern'),
        none: dlg('COLLEGES.absent.to.none')
      }
    }
  };
  const CHOOSABLE = ['founders', 'orrin', 'lantern'];

  // every scholar in Wrenford, by role (FOLK roles in js/explore_folk.js, the Year's in js/explore_year.js)
  const MEMBERS = {
    // Founders'
    tutor: 'founders',
    tutorRoom: 'founders',
    examiner: 'founders',
    chaplain: 'founders',
    porter: 'founders',
    corin: 'founders',
    rook: 'founders',
    // Orrin
    keeper: 'orrin',
    weizan: 'orrin',
    tripMaster: 'orrin',
    marigold: 'orrin',
    aurelia: 'orrin',
    dq_arcane: 'orrin', // Imelda Lisle, Dr Nightingale's student, reading in the Collegium Library
    // Lantern
    wrexley: 'lantern',
    fizzwick: 'lantern',
    isla: 'lantern',
    ponder: 'lantern',
    // All Absent
    ashgrove: 'absent'
  };
  const PARTNER_ROLES = ['partner', 'partnerLost', 'tripPartner', 'tutPartner'];

  // the lecturers' rooms: up a staircase in their college's quad (tile coordinates of the doorway, just in
  // front of its step; the doorways themselves are STAIR_AT in tools/mapgen/wrenford.js). Names and art are the Year's (LECT, sprites/folk/lect_<element>.png).
  const DONS = {
    ice: {
      college: 'founders',
      stair: 'Staircase IV',
      x: 36.3,
      y: 33.3,
      sector: 'Frostmarket',
      lines: dlg.list('DONS.ice.lines')
    },
    earth: {
      college: 'founders',
      stair: 'Staircase I',
      x: 24.2,
      y: 38.7,
      sector: 'the Quarry Ward',
      lines: dlg.list('DONS.earth.lines')
    },
    arcane: {
      college: 'orrin',
      stair: 'Staircase B',
      x: 47.9,
      y: 17.6,
      sector: 'the Collegium',
      lines: dlg.list('DONS.arcane.lines')
    },
    water: {
      college: 'orrin',
      stair: 'Staircase C',
      x: 40.9,
      y: 16.9,
      sector: 'the Drowned Quarter',
      lines: dlg.list('DONS.water.lines')
    },
    fire: {
      college: 'lantern',
      stair: 'Staircase II',
      x: 9.6,
      y: 9.3,
      sector: 'Cindergate',
      lines: dlg.list('DONS.fire.lines')
    },
    lightning: {
      college: 'lantern',
      stair: 'Staircase III',
      x: 9.6,
      y: 13.7,
      sector: 'Spirewatch',
      lines: dlg.list('DONS.lightning.lines')
    },
    dark: {
      college: 'absent',
      stair: 'Staircase A',
      x: 47.2,
      y: 33.7,
      sector: 'Gloamside',
      lines: dlg.list('DONS.dark.lines')
    },
    air: {
      college: 'absent',
      stair: 'Staircase B',
      x: 47.2,
      y: 38.9,
      sector: 'the Heights',
      lines: dlg.list('DONS.air.lines')
    }
  };
  // the commission: bring a lecturer spill of their element for their research, once
  const COMMISSION = { n: 4, pay: Money.s(30) };
  // your own rooms, up a staircase in your college's quad
  const MY_ROOMS = {
    founders: { stair: 'Staircase VII', x: 24.2, y: 33.3 },
    orrin: { stair: 'Staircase D', x: 40.9, y: 22.1 },
    lantern: { stair: 'the Lantern stair', x: 3.3, y: 15.3 }
  };

  // ── the lecturers' errands in Corvanthe (the user: "after you do their job, the lecturers should have a
  //    themey quest for you in the outer districts": capture an Echo, retrieve a manuscript, talk to someone
  //    studying there, a ritual in the ruins, a gleaner gang with a relic). Offered once the commission is
  //    done; state in quests.wren.dons[el].q: 'on' → 'got' (you have it) → 'done' (handed in). Each one's
  //    place() runs on entering its map (onMap): a person, a thing on the ground or an Echo, and a gold trail
  //    to it. Wards for a ritual are cast in your home element if the lecturer's is barred to you. ──
  const ERRAND_PAY = Money.s(50);
  const ROGUE = 'rogue_0'; // the fire renegade from js/explore_bands.js ROGUES, painted on loading
  const IMELDA_LOOK = {
    name: 'Imelda',
    sex: 'f',
    age: 'middle',
    fig: 'mid_woman_3',
    robe: 'Teal',
    trim: 'Silver',
    hair: 'Brown',
    skin: 'Fair',
    eyes: 'Grey',
    elem: 'arcane',
    staff: 'Ash',
    topper: ''
  };
  const ERRANDS = {
    fire: {
      map: 'cindergate',
      name: 'The Ember Lens',
      where: dlg('ERRANDS.fire.where'),
      kind: 'a gleaner gang',
      offer: dlg('ERRANDS.fire.offer'),
      remind: dlg('ERRANDS.fire.remind'),
      item: dlg('ERRANDS.fire.item'),
      back: dlg('ERRANDS.fire.back')
    },
    air: {
      map: 'heights',
      name: 'The Last Page',
      where: dlg('ERRANDS.air.where'),
      kind: 'an Echo to bring down',
      offer: dlg('ERRANDS.air.offer'),
      remind: dlg('ERRANDS.air.remind'),
      item: dlg('ERRANDS.air.item'),
      back: dlg('ERRANDS.air.back')
    },
    lightning: {
      map: 'spirewatch',
      name: 'Catch a Bolt',
      where: dlg('ERRANDS.lightning.where'),
      kind: 'a ritual',
      offer: dlg('ERRANDS.lightning.offer'),
      remind: dlg('ERRANDS.lightning.remind'),
      item: dlg('ERRANDS.lightning.item'),
      back: dlg('ERRANDS.lightning.back')
    },
    arcane: {
      map: 'collegium',
      name: 'The Borrowed Thesis',
      where: dlg('ERRANDS.arcane.where'),
      kind: 'someone studying there',
      offer: dlg('ERRANDS.arcane.offer'),
      remind: dlg('ERRANDS.arcane.remind'),
      item: dlg('ERRANDS.arcane.item'),
      back: dlg('ERRANDS.arcane.back')
    },
    water: {
      map: 'drowned_quarter',
      name: "The Ferryman's Echo",
      where: dlg('ERRANDS.water.where'),
      kind: 'an Echo to bottle',
      offer: dlg('ERRANDS.water.offer'),
      remind: dlg('ERRANDS.water.remind'),
      item: dlg('ERRANDS.water.item'),
      back: dlg('ERRANDS.water.back')
    },
    earth: {
      map: 'quarry_ward',
      name: 'The Waking Stone',
      where: dlg('ERRANDS.earth.where'),
      kind: 'a ritual, then an Echo to bottle',
      offer: dlg('ERRANDS.earth.offer'),
      remind: dlg('ERRANDS.earth.remind'),
      item: dlg('ERRANDS.earth.item'),
      back: dlg('ERRANDS.earth.back')
    },
    ice: {
      map: 'frostmarket',
      name: 'An Apple from Frostmarket',
      where: dlg('ERRANDS.ice.where'),
      kind: 'something to fetch',
      offer: dlg('ERRANDS.ice.offer'),
      remind: dlg('ERRANDS.ice.remind'),
      item: dlg('ERRANDS.ice.item'),
      back: null // what she says depends on how you came by it (iceBack)
    },
    dark: {
      map: 'gloamside',
      name: 'A Question for the Lamplighter',
      where: dlg('ERRANDS.dark.where'),
      kind: 'a word with someone',
      offer: dlg('ERRANDS.dark.offer'),
      remind: dlg('ERRANDS.dark.remind'),
      item: dlg('ERRANDS.dark.item'),
      back: dlg('ERRANDS.dark.back')
    }
  };
  const KILN = 'Kiln Hartop'; // the gang's leader in Cindergate
  // ── the second errands (the user: after the first, a harder one in their inner district): offered once
  //    the first is handed in; state on the same record as st.q2 / st.k2. Inner districts are deeper and
  //    their Echoes stronger, so these are meant for a full party. ──
  const ERRAND2_PAY = Money.c(4);
  const GREER = 'Mother Greer'; // the hedge-witch's crew at the Fallen Face (rogue_1, js/explore_bands.js)
  const GREER_ROGUE = 'rogue_1';
  const YSELLA_LOOK = {
    name: 'Ysella',
    sex: 'f',
    age: 'old',
    fig: 'old_woman_3',
    robe: 'Forest',
    trim: 'Silver',
    hair: 'White',
    skin: 'Tan',
    eyes: 'Grey',
    elem: 'water',
    staff: 'Driftwood',
    topper: ''
  };
  const ERRANDS2 = {
    fire: {
      map: 'crucible',
      name: "The Smith-Father's Ember",
      where: dlg('ERRANDS2.fire.where'),
      kind: 'an Echo to bring down',
      offer: dlg('ERRANDS2.fire.offer'),
      remind: dlg('ERRANDS2.fire.remind'),
      item: dlg('ERRANDS2.fire.item'),
      back: dlg('ERRANDS2.fire.back')
    },
    air: {
      map: 'drift',
      name: 'The Letter on the Desk',
      where: dlg('ERRANDS2.air.where'),
      kind: 'a ritual to ride the wind',
      offer: dlg('ERRANDS2.air.offer'),
      remind: dlg('ERRANDS2.air.remind'),
      item: dlg('ERRANDS2.air.item'),
      back: dlg('ERRANDS2.air.back')
    },
    lightning: {
      map: 'conductory',
      name: 'Say It Back',
      where: dlg('ERRANDS2.lightning.where'),
      kind: 'a ritual',
      offer: dlg('ERRANDS2.lightning.offer'),
      remind: dlg('ERRANDS2.lightning.remind'),
      item: dlg('ERRANDS2.lightning.item'),
      back: dlg('ERRANDS2.lightning.back')
    },
    arcane: {
      map: 'old_schools',
      name: 'The Unshelved Lectures',
      where: dlg('ERRANDS2.arcane.where'),
      kind: 'a manuscript to win back',
      offer: dlg('ERRANDS2.arcane.offer'),
      remind: dlg('ERRANDS2.arcane.remind'),
      item: dlg('ERRANDS2.arcane.item'),
      back: dlg('ERRANDS2.arcane.back')
    },
    water: {
      map: 'sunken_harbour',
      name: 'Where the Ferry Went',
      where: dlg('ERRANDS2.water.where'),
      kind: 'someone studying there',
      offer: dlg('ERRANDS2.water.offer'),
      remind: dlg('ERRANDS2.water.remind'),
      item: dlg('ERRANDS2.water.item'),
      back: dlg('ERRANDS2.water.back')
    },
    earth: {
      map: 'deep_cut',
      name: "The Fallen Face's Eye",
      where: dlg('ERRANDS2.earth.where'),
      kind: 'a gang with a relic',
      offer: dlg('ERRANDS2.earth.offer'),
      remind: dlg('ERRANDS2.earth.remind'),
      item: dlg('ERRANDS2.earth.item'),
      back: dlg('ERRANDS2.earth.back')
    },
    ice: {
      map: 'winter_fair',
      name: "Professor Rime's Shawl",
      where: dlg('ERRANDS2.ice.where'),
      kind: 'something to fetch, with a choice',
      offer: dlg('ERRANDS2.ice.offer'),
      remind: dlg('ERRANDS2.ice.remind'),
      item: dlg('ERRANDS2.ice.item'),
      back: null // what she says depends on how you came by it (iceBack2)
    },
    dark: {
      map: 'necropolis',
      name: "The Fellow's Last Chapter",
      where: dlg('ERRANDS2.dark.where'),
      kind: 'a ritual',
      offer: dlg('ERRANDS2.dark.offer'),
      remind: dlg('ERRANDS2.dark.remind'),
      item: dlg('ERRANDS2.dark.item'),
      back: dlg('ERRANDS2.dark.back')
    }
  };
  function iceBack2(st) {
    return st.k2 === 'paid'
      ? dlg('iceBack2.professor-rime-puts-the-shawl')
      : dlg('iceBack2.professor-rime-takes-the-shawl');
  }

  // ── state ──
  const Q = api => api.quest('wren');
  const mine = api => Q(api).college || null;
  const lect = el => (Year() && Year().LECT && Year().LECT[el]) || { who: 'A Fellow' };
  const graduated = api => !!(api.fullMagic && api.fullMagic());
  function collegeOf(role, api) {
    if (PARTNER_ROLES.includes(role)) return mine(api) || 'founders';
    if (/^don_/.test(role)) return (DONS[role.slice(4)] || {}).college || null;
    return MEMBERS[role] || null;
  }

  // a title with the college after the name, the way Oxford writes it: "Mr Quill, Orrin"
  function withCollege(t, role, api) {
    const c = t && collegeOf(role, api);
    if (!c || t.includes(COLLEGES[c].name)) return t;
    const s = COLLEGES[c].short;
    return /\)$/.test(t) ? t.replace(/\)$/, ', ' + s + ')') : t + ' (' + s + ')';
  }

  // the first time you speak to each scholar: a word about their college and yours
  function meet(n, api) {
    const c = collegeOf(n.role, api);
    if (!c || PARTNER_ROLES.includes(n.role) || !api.toast) return;
    const q = Q(api);
    q.met = q.met || {};
    if (q.met[n.role]) return;
    q.met[n.role] = true;
    const me = mine(api) || 'none';
    api.toast(COLLEGES[c].name + ': "' + COLLEGES[c].to[me] + '"');
  }

  // choose your college (Dr Penhallow, at matriculation or Finals); then() carries on
  function choose(api, who, then) {
    api.dialog(
      who,
      dlg('choose.first-the-formality-which-college', {
        CHOOSABLE: CHOOSABLE.map(c => COLLEGES[c].name + ': ' + COLLEGES[c].pitch).join('\n\n')
      }),
      CHOOSABLE.map(c => ({
        label: COLLEGES[c].name,
        fn: () => {
          Q(api).college = c;
          api.save();
          api.toast(
            dlg('choose.you-are-a-member-of', { colleges: COLLEGES[c].name, roomsWhere: roomsWhere(c) })
          );
          if (then) then();
          if (api.refreshDoors) api.refreshDoors();
        }
      }))
    );
  }
  function roomsWhere(c) {
    const r = MY_ROOMS[c];
    return r ? r.stair + ', ' + COLLEGES[c].name : COLLEGES[c].name;
  }

  // ── doors: your rooms (once you're a member) and, once graduated, the lecturers' ──
  function doors(api) {
    if (api.mapId() !== 'wrenford') return [];
    const out = [],
      c = mine(api);
    if (c && MY_ROOMS[c] && Q(api).stage >= 1) {
      const r = MY_ROOMS[c];
      out.push({
        id: 'myrooms',
        x: r.x * T,
        y: r.y * T,
        type: 'collegeRoom',
        name: 'Your Rooms, ' + COLLEGES[c].short,
        label: dlg('doors.your-rooms', { stair: r.stair }),
        el: 'arcane',
        noMark: true,
        ev: { type: 'empty' }
      });
    }
    if (graduated(api))
      for (const el of Object.keys(DONS)) {
        const D = DONS[el];
        out.push({
          id: 'don_' + el,
          x: D.x * T,
          y: D.y * T,
          type: 'donRooms',
          name: lect(el).who + "'s Rooms",
          label: '🚪 ' + D.stair + ', ' + COLLEGES[D.college].short + ' (' + lect(el).who + ')',
          el,
          noMark: true,
          ev: { type: 'empty' }
        });
      }
    return out;
  }

  // ── the lecturers as people ──
  const knows = role =>
    (/^don_/.test(role) && !!DONS[role.slice(4)]) ||
    role === 'dq_fire' ||
    role === 'dq_arcane' ||
    role === 'dq2_water' ||
    role === 'dq2_earth';
  const elOf = n => n.role.slice(n.role.indexOf('_') + 1);
  function title(n, api) {
    if (n.role === 'dq_fire') return KILN + ' (A Gleaner Gang)';
    if (n.role === 'dq2_earth') return GREER + ' (A Hedge-Witch)';
    if (n.role === 'dq2_water') return 'Ysella Brine (Harbour Sounder)';
    if (n.role === 'dq_arcane') return withCollege('A Scholar (Imelda Lisle)', n.role, api);
    const el = elOf(n);
    return withCollege(
      'Lecturer in ' + (el === 'arcane' || el === 'dark' ? 'the ' : '') + up(el) + ' (' + lect(el).who + ')',
      n.role,
      api
    );
  }
  const rogue = (api, k) => (api && api.chars && api.chars[k || ROGUE]) || {};
  const sprite = (n, api) =>
    n.role === 'dq2_earth'
      ? rogue(api, GREER_ROGUE).sprite || null
      : n.role === 'dq2_water'
        ? YSELLA_LOOK._sprite || null
        : n.role === 'dq_fire'
          ? rogue(api).sprite || null
          : n.role === 'dq_arcane'
            ? IMELDA_LOOK._sprite || null
            : 'sprites/folk/lect_' + elOf(n) + '.png';
  const face = (n, api) =>
    n.role === 'dq2_earth'
      ? rogue(api, GREER_ROGUE).face || null
      : n.role === 'dq2_water'
        ? YSELLA_LOOK._face || null
        : n.role === 'dq_fire'
          ? rogue(api).face || null
          : n.role === 'dq_arcane'
            ? IMELDA_LOOK._face || null
            : 'sprites/folk/lect_' + elOf(n) + '_face.png';
  const absent = () => false;
  function talk(n, api) {
    if (n.role === 'dq_fire') return kilnTalk(n, api);
    if (n.role === 'dq_arcane') return imeldaTalk(n, api);
    if (n.role === 'dq2_earth') return greerTalk(n, api);
    if (n.role === 'dq2_water') return ysellaTalk(n, api);
    const el = elOf(n),
      D = DONS[el],
      q = Q(api);
    q.dons = q.dons || {};
    const st = (q.dons[el] = q.dons[el] || { i: 0 });
    const say = (x, ch) => api.dialog(title(n, api), x, ch || []);
    const line = D.lines[st.i % D.lines.length];
    st.i++;
    api.save();
    const ch = [];
    if (!st.asked)
      ch.push({
        label: dlg('talk.is-there-any-work-going'),
        fn: () => {
          st.asked = true;
          api.save();
          say(
            dlg('talk.work-for-a-graduate-brightens', {
              who: lect(el).who,
              commission_n: COMMISSION.n,
              el,
              sector: D.sector,
              pay: Money.say(COMMISSION.pay)
            })
          );
        }
      });
    else if (!st.done) {
      const have = api.spillOf ? api.spillOf(el) : 0;
      ch.push({
        label: dlg('talk.hand-over-spill-carried', { commission_n: COMMISSION.n, el, have }),
        disabled: have < COMMISSION.n,
        fn: () => {
          api.takeSpillOf(el, COMMISSION.n);
          st.done = true;
          api.addMoney(COMMISSION.pay);
          api.save();
          api.toast('+' + Money.say(COMMISSION.pay) + ' from ' + COLLEGES[D.college].name);
          say(
            dlg('talk.the-crystals-go-into-a', {
              asbestos:
                el === 'fire'
                  ? dlg('talk.asbestos')
                  : el === 'water'
                    ? dlg('talk.oilcloth')
                    : dlg('talk.felt'),
              sector: D.sector
            })
          );
        }
      });
    }
    errandChoices(el, st, api, say).forEach(c => ch.push(c));
    // a companion with you who's ready for a lesson can study this element here (docs/companion-growth-design.md)
    if (api.teachChoices) api.teachChoices({ elem: el, who: lect(el).who }).forEach(c => ch.push(c));
    ch.push({
      label: dlg('talk.ask-about', { sector: D.sector }),
      fn: () => say(D.lines[1])
    });
    ch.push({ label: dlg('talk.goodbye') });
    say(line, ch);
    return true;
  }

  // ── the errands: what the lecturer says about one ──
  function errandChoices(el, st, api, say) {
    const R = ERRANDS[el];
    if (!R || !st.done) return [];
    if (!st.q)
      return [
        {
          label: dlg('errandChoices.is-there-anything-else-i'),
          fn: () =>
            say(R.offer, [
              {
                label: dlg('errandChoices.ill-go', { r: R.name }),
                fn: () => {
                  st.q = 'on';
                  api.save();
                  api.toast(dlg('errandChoices.new-errand', { r: R.name, Where: up(R.where) }));
                }
              },
              { label: dlg('errandChoices.not-now') }
            ])
        }
      ];
    if (st.q === 'on') return [{ label: dlg('errandChoices.about', { r: R.name }), fn: () => say(R.remind) }];
    if (st.q === 'done') return errand2Choices(el, st, api, say);
    if (st.q === 'got')
      return [
        {
          label: dlg('errandChoices.hand-over', { item: R.item }),
          fn: () => {
            st.q = 'done';
            api.addMoney(ERRAND_PAY);
            api.addPotions(1);
            if (api.compXp) api.compXp(90);
            api.save();
            api.toast(
              dlg('errandChoices.and-a-potion-from', {
                ERRAND_PAY: Money.say(ERRAND_PAY),
                colleges: COLLEGES[DONS[el].college].name
              })
            );
            say(el === 'ice' ? iceBack(st) : R.back);
          }
        }
      ];
    return [];
  }
  function errand2Choices(el, st, api, say) {
    const R = ERRANDS2[el];
    if (!R) return [];
    if (!st.q2)
      return [
        {
          label: dlg('errand2Choices.is-there-anything-more-deeper'),
          fn: () =>
            say(R.offer, [
              {
                label: dlg('errand2Choices.ill-go', { r: R.name }),
                fn: () => {
                  st.q2 = 'on';
                  api.save();
                  api.toast(dlg('errand2Choices.new-errand', { r: R.name, Where: up(R.where) }));
                }
              },
              { label: dlg('errand2Choices.not-now') }
            ])
        }
      ];
    if (st.q2 === 'on')
      return [{ label: dlg('errand2Choices.about', { r: R.name }), fn: () => say(R.remind) }];
    if (st.q2 === 'got')
      return [
        {
          label: dlg('errand2Choices.hand-over', { item: R.item }),
          fn: () => {
            st.q2 = 'done';
            api.addMoney(ERRAND2_PAY);
            api.addPotions(2);
            if (api.compXp) api.compXp(150);
            api.save();
            const thanks = () => {
              api.toast(
                dlg('errand2Choices.and-2-potions-from', {
                  ERRAND2_PAY: Money.say(ERRAND2_PAY),
                  colleges: COLLEGES[DONS[el].college].name
                })
              );
              say(el === 'ice' ? iceBack2(st) : R.back);
            };
            // a flourish in their rooms first (js/explore_errand_scenes.js)
            const SC = window.ExploreErrandScenes;
            if (SC) SC.handin(api, el, 'don_' + el).then(thanks, thanks);
            else thanks();
          }
        }
      ];
    return [];
  }
  function iceBack(st) {
    return st.k === 'paid'
      ? dlg('iceBack.professor-rime-holds-the-apple')
      : dlg('iceBack.professor-rime-turns-the-apple');
  }

  // ── the errands on the map: placed whenever you arrive where one is (people, things and Echoes don't
  //    keep between visits), with a gold trail to it from outside ──
  const ST = (api, el) => (Q(api).dons || {})[el] || null;
  const libraryHere = api =>
    /^room:collegium#/.test(api.mapId() || '') && (api.room() || {}).type === 'library';
  function got(api, el, msg, two, scene) {
    const st = ST(api, el),
      k = two ? 'q2' : 'q';
    if (!st || st[k] !== 'on') return;
    st[k] = 'got';
    api.save();
    const tell = () =>
      api.toast(
        dlg('got.take-it-to', {
          msg,
          who: lect(el).who,
          stair: DONS[el].stair,
          colleges: COLLEGES[DONS[el].college].name
        })
      );
    // the hard ones get a cutscene first (js/explore_errand_scenes.js); the quest is already done
    const SC = window.ExploreErrandScenes;
    if (two && SC) SC.payoff(api, el, scene && scene.at, scene).then(tell, tell);
    else tell();
  }
  // where a thing stands, on a street you can walk to
  function spotBy(api, re, dx, dy) {
    const m = api.room() || {},
      o = api.findObj(re, ((m.cols || 56) * T) / 2, ((m.rows || 44) * T) / 2);
    const g = (m.spawns && (m.spawns.gate || m.spawns.start)) || [28 * T, 30 * T];
    return api.streetNear((o ? o.x : g[0]) + (dx || 0), (o ? o.y : g[1]) + (dy || 0));
  }
  // the ward for a ritual: the lecturer's element if you studied it, else your own ("any ward will do")
  const ritualElem = (api, el) => {
    const m = api.magic && api.magic();
    const can = !(api.barred && api.barred() === el) && !(m && m.elems && !m.elems.includes(el));
    return can ? el : (api.homeElem && api.homeElem()) || el;
  };
  async function ritual(api, el, tier) {
    const e = ritualElem(api, el);
    return api.practise({ cat: 'protect', elem: e, tier });
  }
  const PLACE = {
    fire(api) {
      const at = spotBy(api, /^camp$/, 0, -T); // by the camp's wagon, off the gate's way out
      api.addNpc({ role: 'dq_fire', x: at.x, y: at.y });
      return at;
    },
    air(api) {
      const at = spotBy(api, /^weathervane/);
      api.spawnEcho({
        id: 'dq_air',
        el: 'air',
        foes: [['echo_air_strong', 1]],
        x: at.x,
        y: at.y,
        r: 90,
        onWin: () => got(api, 'air', dlg('PLACE.air.the-whirlwind-comes-apart-in'))
      });
      return at;
    },
    lightning(api) {
      const at = spotBy(api, /^fallenBell/, 0, T);
      api.addProp({
        id: 'lightning',
        kind: 'ritualCircle',
        decal: true,
        scale: 0.55,
        x: at.x,
        y: at.y + 20,
        title: "Dr Fulmer's Chalk Circle",
        text: dlg('PLACE.lightning.a-circle-of-chalk-glyphs')
      });
      return at;
    },
    arcane(api) {
      if (!libraryHere(api)) return api.doorPos('library');
      if (IMELDA_LOOK._sprite) placeImelda(api);
      else
        api
          .heroDef(IMELDA_LOOK)
          .then(d => {
            if (!d) return;
            IMELDA_LOOK._sprite = d.sprite;
            IMELDA_LOOK._face = d.face;
            if (libraryHere(api)) placeImelda(api);
          })
          .catch(() => {});
      return null;
    },
    water(api) {
      const at = spotBy(api, /^jetty/);
      api.addProp({
        id: 'water',
        kind: 'postRing',
        x: at.x + 26,
        y: at.y + 10,
        title: 'The Old Ferry Stage',
        text: dlg('PLACE.water.a-mooring-post-with-a')
      });
      if (ST(api, 'water').k === 'hailed') hailed(api, at);
      return at;
    },
    earth(api) {
      const at = spotBy(api, /^stoneYard/);
      api.addProp({
        id: 'earth',
        kind: 'ritualCircle',
        decal: true,
        scale: 0.55,
        x: at.x,
        y: at.y + 20,
        title: 'The Old Stone Yard',
        text: dlg('PLACE.earth.cut-blocks-stacked-where-the')
      });
      if (ST(api, 'earth').k === 'woke') woke(api, at);
      return at;
    },
    ice(api) {
      const at = spotBy(api, /^frostStall/);
      api.addProp({
        id: 'ice',
        kind: 'basketApples',
        x: at.x + 28,
        y: at.y + 8,
        scale: 0.3,
        title: 'A Frozen Stall',
        text: dlg('PLACE.ice.a-basket-of-apples-under')
      });
      return at;
    },
    dark(api) {
      return api.doorPos('lamplighter');
    }
  };
  function placeImelda(api) {
    const m = api.room() || {},
      d = (m.spawns && (m.spawns.door || m.spawns.start)) || [5 * T, 6 * T];
    const at = api.streetNear(d[0], d[1] - 3 * T);
    api.addNpc({ role: 'dq_arcane', x: at.x, y: at.y });
  }
  function hailed(api, at) {
    api.spawnEcho({
      id: 'dq_water',
      el: 'water',
      foes: [['echo_water_strong', 1]],
      x: at.x,
      y: at.y + T,
      r: 60,
      onWin: () => got(api, 'water', dlg('hailed.the-ferryman-shrinks-to-a'))
    });
  }
  function woke(api, at) {
    api.spawnEcho({
      id: 'dq_earth',
      el: 'earth',
      foes: [['echo_earth_strong', 1]],
      x: at.x,
      y: at.y + T,
      r: 60,
      onWin: () => got(api, 'earth', dlg('woke.the-stone-thing-slumps-into'))
    });
  }

  // ── the second errands on the map (inner districts) ──
  const got2 = (api, el, msg, scene) => got(api, el, msg, true, scene || { at: SPOT2[el] });
  const SPOT2 = {}; // where each second errand was placed on this visit, for its cutscene
  function paint(api, look, then) {
    if (look._sprite) return then();
    api
      .heroDef(look)
      .then(d => {
        if (!d) return;
        look._sprite = d.sprite;
        look._face = d.face;
        then();
      })
      .catch(() => {});
  }
  function echo2(api, el, at, foes, msg) {
    api.spawnEcho({
      id: 'dq2_' + el,
      el,
      foes,
      x: at.x,
      y: at.y,
      r: 80,
      onWin: () => got2(api, el, msg)
    });
  }
  const PLACE2 = {
    fire(api) {
      const at = spotBy(api, /^lavaWell/, 0, T);
      echo2(
        api,
        'fire',
        at,
        [
          ['echo_fire_strong', 2],
          ['echo_fire_weak', 2],
          ['echo_fire_weak', 2]
        ],
        dlg('PLACE2.fire.the-forge-master-gutters-out')
      );
      return at;
    },
    air(api) {
      const at = spotBy(api, /^ropeBridge/, 0, T);
      api.addProp({
        id: '2_air',
        kind: 'ritualCircle',
        decal: true,
        scale: 0.55,
        x: at.x,
        y: at.y + 20,
        title: 'The Updraught',
        text: dlg('PLACE2.air.here-by-the-rope-bridge')
      });
      return at;
    },
    lightning(api) {
      const at = spotBy(api, /^coilBig/, 0, T);
      api.addProp({
        id: '2_lightning',
        kind: 'ritualCircle',
        decal: true,
        scale: 0.55,
        x: at.x,
        y: at.y + 20,
        title: 'The Great Coil',
        text: dlg('PLACE2.lightning.the-councils-listening-coil-three')
      });
      return at;
    },
    arcane(api) {
      const at = spotBy(api, /^scrollRack/, 0, T);
      echo2(
        api,
        'arcane',
        at,
        [
          ['echo_arcane_strong', 2],
          ['echo_arcane_weak', 2],
          ['echo_arcane_weak', 2]
        ],
        dlg('PLACE2.arcane.the-flying-books-drop-like')
      );
      return at;
    },
    water(api) {
      const at = spotBy(api, /^seaGod/, 0, T);
      paint(api, YSELLA_LOOK, () => {
        if ((api.mapId() || '') === ERRANDS2.water.map) api.addNpc({ role: 'dq2_water', x: at.x, y: at.y });
      });
      return at;
    },
    earth(api) {
      const at = spotBy(api, /^giantHead/, 0, T);
      api.addNpc({ role: 'dq2_earth', x: at.x, y: at.y });
      return at;
    },
    ice(api) {
      const at = spotBy(api, /^furTent/, 0, T);
      api.addProp({
        id: '2_ice',
        kind: 'sledFurs',
        x: at.x + 30,
        y: at.y + 8,
        title: 'A Sled of Furs',
        text: dlg('PLACE2.ice.a-sled-piled-with-furs')
      });
      return at;
    },
    dark(api) {
      const at = spotBy(api, /^tombGrand/, 0, T);
      api.addProp({
        id: '2_dark',
        kind: 'bookClosed',
        scale: 0.22,
        x: at.x,
        y: at.y,
        title: 'The Chained Chapter',
        text: dlg('PLACE2.dark.a-slim-bound-manuscript-hangs')
      });
      return at;
    }
  };
  // the second errands' things on the ground (lore 'dq:2_<element>')
  function inspect2(el, o, api) {
    const st = ST(api, el),
      L = api.lore(o.lore) || ['', ''];
    const say = (t, x, ch) => api.dialog(t, x, ch || []);
    if (!st || st.q2 !== 'on') {
      say(L[0], L[1]);
      return true;
    }
    if (el === 'air' || el === 'lightning' || el === 'dark') {
      const e = el === 'dark' ? null : ritualElem(api, el),
        own = !e || e === el;
      const how = {
        air: '\n\n' + dlg('inspect2.raise-a-ward-into-the'),
        lightning: '\n\n' + dlg('inspect2.stand-in-the-circle-and'),
        dark: '\n\n' + dlg('inspect2.unweave-the-chain-a-dispel')
      }[el];
      const cast = {
        air: { cat: 'protect', elem: e, tier: 2 },
        lightning: { cat: 'damage', elem: e, tier: 3 },
        dark: { cat: 'dispel', tier: 2 }
      }[el];
      say(
        L[0],
        L[1] +
          how +
          (own ? '' : '\n\n' + dlg('inspect2.you-never-studied-your-own', { El: up(el), E: up(e) })),
        [
          {
            label:
              (el === 'air'
                ? dlg('inspect2.raise-the-ward')
                : el === 'lightning'
                  ? dlg('inspect2.strike-the-coil')
                  : dlg('inspect2.unweave-the-chain')) + (e ? ' (' + up(e) + ')' : ''),
            fn: async () => {
              const ok = await api.practise(cast);
              if (!ok) {
                api.toast(
                  {
                    air: dlg('inspect2.the-ward-thins-and-the'),
                    lightning: dlg('inspect2.the-strike-falls-short-and'),
                    dark: dlg('inspect2.the-chain-tightens-and-slips')
                  }[el]
                );
                return;
              }
              api.dropProp('2_' + el);
              got2(
                api,
                el,
                {
                  air: dlg('inspect2.the-wind-takes-you-up'),
                  lightning: dlg('inspect2.the-coil-drinks-the-strike'),
                  dark: dlg('inspect2.the-chain-comes-undone-strand')
                }[el]
              );
            }
          },
          { label: dlg('inspect2.not-yet') }
        ]
      );
      return true;
    }
    if (el === 'ice') {
      const potions = api.potions(),
        glass = api.spillOf('fire');
      const take = msg => {
        api.dropProp('2_ice');
        got2(api, 'ice', msg, { at: SPOT2.ice, stole: st.k2 === 'stole' });
      };
      say(L[0], L[1], [
        {
          label: dlg('inspect2.leave-a-potion-on-the'),
          disabled: potions < 1,
          fn: () => {
            api.addPotions(-1);
            st.k2 = 'paid';
            take(dlg('inspect2.you-leave-a-potion-among'));
          }
        },
        {
          label: dlg('inspect2.leave-2-cinderglass-something-warm', { glass }),
          disabled: glass < 2,
          fn: () => {
            api.takeSpillOf('fire', 2);
            st.k2 = 'paid';
            take(dlg('inspect2.you-set-two-cinderglass-in'));
          }
        },
        {
          label: dlg('inspect2.just-take-it'),
          fn: () =>
            api.battle({
              title: 'Not Yours',
              foes: [
                { key: 'echo_ice_strong', level: 2, name: 'The Furrier' },
                { key: 'echo_ice_weak', level: 2, name: 'The Fair' },
                { key: 'echo_ice_weak', level: 2, name: 'The Fair' }
              ],
              text: {
                winTitle: 'Taken',
                win: dlg('inspect2.the-rime-figures-break-apart'),
                loseTitle: 'Not Yours',
                lose: dlg('inspect2.you-come-round-in-the')
              },
              onWin: () => {
                st.k2 = 'stole';
                take(dlg('inspect2.you-have-professor-rimes-shawl'));
              }
            })
        },
        { label: dlg('inspect2.leave-it') }
      ]);
      return true;
    }
    return false;
  }

  // Ysella Brine, who has sounded the Sunken Harbour every day since it sank
  function ysellaTalk(n, api) {
    const st = ST(api, 'water'),
      t = title(n, api);
    const say = (x, ch) => api.dialog(t, x, ch || []);
    if (!st || st.q2 !== 'on') {
      const lines = dlg.list('ysellaTalk.an-old-woman-in-a');
      st && (st.ys = (st.ys || 0) + 1);
      say(lines[((st && st.ys) || 0) % lines.length]);
      return true;
    }
    const chart = () => {
      api.dropNpc('dq2_water');
      got2(api, 'water', dlg('ysellaTalk.ysella-brines-chart-of-the'));
    };
    say(dlg('ysellaTalk.an-old-woman-sits-on'), [
      {
        label: dlg('ysellaTalk.tell-her-about-the-ferryman'),
        fn: () =>
          say(dlg('ysellaTalk.you-tell-her-the-stage'), [
            { label: dlg('ysellaTalk.take-the-chart'), fn: chart }
          ])
      },
      {
        label: dlg('ysellaTalk.ask-where-the-ferry-ran'),
        fn: () => say(dlg('ysellaTalk.hah-thats-a-question-with'))
      },
      { label: dlg('ysellaTalk.leave-her-to-her-soundings') }
    ]);
    return true;
  }

  // Mother Greer's crew at the Fallen Face (the earth hedge-witch's painted figure, rogue_1)
  function greerTalk(n, api) {
    const st = ST(api, 'earth'),
      t = title(n, api);
    const say = (x, ch) => api.dialog(t, x, ch || []);
    if (!st || st.q2 !== 'on') {
      say(dlg('greerTalk.its-a-big-face-dearie'));
      return true;
    }
    const done = () => {
      api.dropNpc('dq2_earth');
      got2(api, 'earth', dlg('greerTalk.the-lodestone-chip-still-warm'));
    };
    const ours = mine(api) === DONS.earth.college;
    say(dlg('greerTalk.an-old-woman-in-ochre'), [
      {
        label: dlg('greerTalk.pay-2-crowns'),
        disabled: api.purse() < Money.c(2),
        fn: () => {
          api.addMoney(-Money.c(2));
          say(dlg('greerTalk.lovely-doing-business-she-drops'));
          done();
        }
      },
      {
        label: dlg('greerTalk.trade-4-lodestone-carried', { spillOf: api.spillOf('earth') }),
        disabled: api.spillOf('earth') < 4,
        fn: () => {
          api.takeSpillOf('earth', 4);
          say(dlg('greerTalk.she-counts-the-lodestone-twice'));
          done();
        }
      },
      {
        label: dlg('greerTalk.sends-her-regards', { who: lect('earth').who }),
        fn: () =>
          ours
            ? (say(dlg('greerTalk.barrow-little-agnes-barrow-mother')), done())
            : say(dlg('greerTalk.and-i-send-her-mine'))
      },
      {
        label: dlg('greerTalk.take-it-from-her'),
        fn: () =>
          api.battle({
            title: "Mother Greer's Crew",
            from: 'dq2_earth',
            foes: [
              { key: GREER_ROGUE, wizard: true, name: GREER },
              { key: 'soldier', level: 2, name: 'Greer Quarryman' },
              { key: 'halberdier', level: 2, name: 'Greer Pikeman' }
            ],
            text: {
              winTitle: 'The Eye Recovered',
              win: dlg('greerTalk.mother-greers-crew-scramble-off'),
              loseTitle: 'Chiselled',
              lose: dlg('greerTalk.you-come-round-with-your')
            },
            onWin: done
          })
      },
      { label: dlg('greerTalk.leave') }
    ]);
    return true;
  }

  function onMap(api) {
    if (!graduated(api)) return;
    const id = api.mapId() || '',
      q = Q(api);
    // The Slow Way sends you to her for Clemency's borrowing (js/explore_clemency.js)
    const clem = window.ClemencyQuest && ClemencyQuest.wantsImelda(api);
    if (clem && libraryHere(api) && !((q.dons || {}).arcane || {}).q) PLACE.arcane(api);
    for (const el of Object.keys(ERRANDS)) {
      const R = ERRANDS[el],
        st = q.dons && q.dons[el];
      if (!st || !st.q) continue;
      // Imelda stays in the library once you've met her
      if (el === 'arcane' && libraryHere(api)) {
        PLACE.arcane(api);
        continue;
      }
      if (st.q !== 'on' || id !== R.map) continue;
      const at = PLACE[el](api, st);
      if (at) {
        api.showWay({ x: at.x, y: at.y, label: R.name });
        api.toast(dlg('onMap.s-errand', { who: lect(el).who, r: R.name, where: R.where }));
      }
    }
    for (const el of Object.keys(ERRANDS2)) {
      const R = ERRANDS2[el],
        st = q.dons && q.dons[el];
      if (!st || st.q2 !== 'on' || id !== R.map) continue;
      const at = PLACE2[el](api, st);
      if (at) {
        SPOT2[el] = at;
        api.showWay({ x: at.x, y: at.y, label: R.name });
        const SC = window.ExploreErrandScenes;
        if (!st.i2 && SC) {
          // the first time you come in with it: a little cutscene of the place
          st.i2 = 1;
          api.save();
          SC.intro(api, el, R, at, lect(el).who);
        } else api.toast(dlg('onMap.s-errand', { who: lect(el).who, r: R.name, where: R.where }));
      }
    }
  }

  // the errands' things on the ground (lore 'dq:<element>')
  function inspect(o, api) {
    const m = /^dq:(\w+)$/.exec(o.lore || '');
    if (!m) return false;
    if (/^2_/.test(m[1])) return inspect2(m[1].slice(2), o, api);
    const el = m[1],
      st = ST(api, el),
      L = api.lore(o.lore) || ['', ''];
    const say = (t, x, ch) => api.dialog(t, x, ch || []);
    if (!st || st.q !== 'on') {
      say(L[0], L[1]);
      return true;
    }
    const at = { x: o.x, y: o.y };
    if (el === 'lightning' || el === 'earth') {
      const e = ritualElem(api, el),
        own = e === el;
      if (el === 'earth' && st.k === 'woke') {
        say(L[0], dlg('inspect.the-circle-is-scuffed-and'));
        return true;
      }
      say(
        L[0],
        L[1] +
          (el === 'lightning'
            ? '\n\n' + dlg('inspect.stand-in-the-circle-and')
            : '\n\n' + dlg('inspect.chalk-the-listening-circle-and')) +
          (own ? '' : '\n\n' + dlg('inspect.you-never-studied-a-ward', { El: up(el), E: up(e) })),
        [
          {
            label: dlg('inspect.raise-the-ward', { E: up(e) }),
            fn: async () => {
              const ok = await ritual(api, el, el === 'lightning' ? 2 : 1);
              if (!ok) {
                api.toast(
                  el === 'lightning'
                    ? dlg('inspect.the-ward-frays-and-the')
                    : dlg('inspect.the-ward-slips-and-the')
                );
                return;
              }
              if (el === 'lightning') {
                api.dropProp('lightning');
                got(api, 'lightning', dlg('inspect.the-bolt-hits-your-ward'));
              } else {
                st.k = 'woke';
                api.save();
                api.toast(dlg('inspect.the-ground-answers-something-heaves'));
                woke(api, at);
              }
            }
          },
          { label: dlg('inspect.not-yet') }
        ]
      );
      return true;
    }
    if (el === 'water') {
      if (st.k === 'hailed') {
        say(L[0], dlg('inspect.the-bell-is-still-swinging'));
        return true;
      }
      say(L[0], L[1], [
        {
          label: dlg('inspect.ring-the-bell-and-hail'),
          fn: () => {
            st.k = 'hailed';
            api.save();
            say(dlg('inspect.the-ferryman'), dlg('inspect.the-bell-clanks-muffled-by'));
            hailed(api, at);
          }
        },
        { label: dlg('inspect.not-yet') }
      ]);
      return true;
    }
    if (el === 'ice') {
      const have = api.purse() >= 1;
      say(L[0], L[1], [
        {
          label: dlg('inspect.leave-a-penny-on-the'),
          disabled: !have,
          fn: () => {
            api.addMoney(-1);
            st.k = 'paid';
            api.dropProp('ice');
            got(api, 'ice', dlg('inspect.you-set-a-penny-on'));
          }
        },
        {
          label: dlg('inspect.just-take-one'),
          fn: () =>
            api.battle({
              title: 'Stop, thief!',
              foes: [
                { key: 'echo_ice_weak', level: 1, name: 'The Stallholder' },
                { key: 'echo_ice_weak', level: 1, name: 'The Market' }
              ],
              text: {
                winTitle: 'Sold',
                win: dlg('inspect.the-frozen-shapes-crack-and'),
                loseTitle: 'Not for Sale',
                lose: dlg('inspect.you-come-round-in-the')
              },
              onWin: () => {
                st.k = 'stole';
                api.dropProp('ice');
                got(api, 'ice', dlg('inspect.you-have-an-apple-from'));
              }
            })
        },
        { label: dlg('inspect.leave-it') }
      ]);
      return true;
    }
    return false;
  }

  // the gang in Cindergate's old camp (Kiln Hartop, the fire renegade's painted figure), with Dr Blaise's Lens
  function kilnTalk(n, api) {
    const st = ST(api, 'fire'),
      t = title(n, api);
    const say = (x, ch) => api.dialog(t, x, ch || []);
    if (!st || st.q !== 'on') {
      say(dlg('kilnTalk.move-along-scholar-nothing-here'));
      return true;
    }
    const lens = () => {
      api.dropNpc('dq_fire');
      got(api, 'fire', dlg('kilnTalk.the-ember-lens-brass-warm'));
    };
    const lantern = mine(api) === 'lantern';
    say(dlg('kilnTalk.a-man-in-a-scorched'), [
      {
        label: dlg('kilnTalk.pay-a-crown-for-it'),
        disabled: api.purse() < Money.c(1),
        fn: () => {
          api.addMoney(-Money.c(1));
          say(dlg('kilnTalk.pleasure-he-tosses-it-over'));
          lens();
        }
      },
      {
        label: dlg('kilnTalk.trade-3-cinderglass-for-it', { spillOf: api.spillOf('fire') }),
        disabled: api.spillOf('fire') < 3,
        fn: () => {
          api.takeSpillOf('fire', 3);
          say(dlg('kilnTalk.he-weighs-the-crystals-and'));
          lens();
        }
      },
      {
        label: dlg('kilnTalk.it-belongs-to-lantern-college'),
        fn: () =>
          lantern
            ? (say(dlg('kilnTalk.lantern-he-looks-at-you')), lens())
            : say(dlg('kilnTalk.does-it-now-his-crew'))
      },
      {
        label: dlg('kilnTalk.take-it-from-him'),
        fn: () =>
          api.battle({
            title: 'The Hartop Crew',
            from: 'dq_fire',
            foes: [
              { key: ROGUE, wizard: true, name: KILN },
              { key: 'soldier', level: 1, name: 'Hartop Bruiser' },
              { key: 'archer', level: 1, name: 'Hartop Lookout' }
            ],
            text: {
              winTitle: 'Lens Recovered',
              win: dlg('kilnTalk.the-crew-scatter-into-the'),
              loseTitle: 'Moved Along',
              lose: dlg('kilnTalk.you-come-round-by-the')
            },
            onWin: lens
          })
      },
      { label: dlg('kilnTalk.leave') }
    ]);
    return true;
  }

  // Imelda Lisle, eleven years in the Collegium Library with Dr Nightingale's thesis
  function imeldaTalk(n, api) {
    const st = ST(api, 'arcane'),
      t = title(n, api);
    const say = (x, ch) => api.dialog(t, x, ch || []);
    // The Slow Way: Clemency Ashby's last borrowing (js/explore_clemency.js) comes first
    if (window.ClemencyQuest && ClemencyQuest.imelda(api, t, !!(st && (st.q === 'got' || st.q === 'done'))))
      return true;
    if (!st || st.q !== 'on') {
      const lines = dlg.list('imeldaTalk.imelda-lisle-is-reading-by');
      st && (st.il = (st.il || 0) + 1);
      say(lines[((st && st.il) || 0) % lines.length]);
      return true;
    }
    const hand = () => got(api, 'arcane', dlg('imeldaTalk.dr-nightingales-thesis-eleven-years'));
    say(dlg('imeldaTalk.a-woman-in-teal-robes'), [
      {
        label: dlg('imeldaTalk.dr-nightingale-would-like-his'),
        fn: () =>
          say(dlg('imeldaTalk.would-he-she-lays-a'), [
            {
              label: dlg('imeldaTalk.tell-her-about-wrenford'),
              fn: () => {
                say(dlg('imeldaTalk.a-town-of-scholars-with'));
                hand();
              }
            },
            {
              label: dlg('imeldaTalk.tell-her-the-truth-about'),
              fn: () => {
                say(dlg('imeldaTalk.you-tell-her-about-the'));
                hand();
              }
            }
          ])
      },
      {
        label: dlg('imeldaTalk.who-keeps-the-lamps-lit'),
        fn: () => say(dlg('imeldaTalk.she-looks-round-at-them'))
      },
      { label: dlg('imeldaTalk.leave-her-to-her-reading') }
    ]);
    return true;
  }

  // a choice for someone another module owns (js/explore.js asks for the Lamplighter's)
  function extra(role, api) {
    if (role !== 'lamplighter') return [];
    const st = ST(api, 'dark');
    if (!st || st.q !== 'on') return [];
    return [
      {
        label: dlg('extra.ask-what-he-lights-the'),
        fn: () => {
          api.dialog('The Lamplighter', dlg('extra.dr-crowe-the-lady-in'), []);
          got(api, 'dark', dlg('extra.the-lamplighters-jar-of-light'));
        }
      }
    ];
  }

  // ── for the guides: the Fellows' rooms, once graduated (each with the door to lead to) ──
  function fellows(api) {
    if (api.mapId() !== 'wrenford') return [];
    const out = [];
    const c = mine(api);
    if (c && MY_ROOMS[c] && Q(api).stage >= 1)
      out.push({
        door: 'myrooms',
        ask: dlg('fellows.where-are-my-rooms'),
        name: 'Your rooms',
        say: dlg('fellows.your-rooms-through-the-gate', { roomsWhere: roomsWhere(c) })
      });
    if (graduated(api))
      for (const el of Object.keys(DONS)) {
        const D = DONS[el];
        out.push({
          door: 'don_' + el,
          ask: dlg('fellows.where-are-s-rooms', { who: lect(el).who }),
          name: lect(el).who + "'s rooms",
          say: '"' + lect(el).who + '? ' + D.stair + ', ' + COLLEGES[D.college].name + '."'
        });
      }
    return out;
  }

  // a college's own lore, with a word if it's yours (lore keys on tools/mapgen/wrenford.js's pieces)
  const LORE_COLLEGE = {
    founders: 'founders',
    foundersQuad: 'founders',
    foundersChapel: 'founders',
    orrin: 'orrin',
    orrinQuad: 'orrin',
    orrinChapel: 'orrin',
    lantern: 'lantern',
    lanternTower: 'lantern',
    absent: 'absent',
    absentChapel: 'absent'
  };
  function loreNote(key, api) {
    const c = LORE_COLLEGE[key];
    if (!c || !api || api.mapId() !== 'wrenford') return '';
    return mine(api) === c
      ? '\n\n' +
          dlg('loreNote.your-college', {
            either: MY_ROOMS[c] ? dlg('loreNote.your-rooms-are-up', { stair: MY_ROOMS[c].stair }) : ''
          })
      : '';
  }

  function journal(api) {
    const c = mine(api);
    if (!c) return '';
    let s =
      'Of ' +
      COLLEGES[c].name +
      (MY_ROOMS[c] ? ' ' + dlg('journal.your-rooms', { stair: MY_ROOMS[c].stair }) : '.');
    const q = Q(api);
    if (q.dons)
      for (const el of Object.keys(q.dons))
        if (q.dons[el].asked && !q.dons[el].done)
          s +=
            '\n' +
            dlg('journal.wants-spill-for-research', {
              who: lect(el).who,
              commission_n: COMMISSION.n,
              el,
              stair: DONS[el].stair,
              colleges: COLLEGES[DONS[el].college].name
            });
    if (q.dons)
      for (const el of Object.keys(q.dons)) {
        const st = q.dons[el],
          R = ERRANDS[el];
        if (!R) continue;
        const R2 = ERRANDS2[el];
        if (R2 && st.q2 === 'on')
          s += '\n' + dlg('journal.s-errand', { who: lect(el).who, r2: R2.name, where: R2.where });
        else if (R2 && st.q2 === 'got')
          s +=
            '\n' +
            dlg('journal.take-to', {
              item: R2.item,
              who: lect(el).who,
              stair: DONS[el].stair,
              colleges: COLLEGES[DONS[el].college].name
            });
        if (st.q === 'on')
          s += '\n' + dlg('journal.s-errand-2', { who: lect(el).who, r: R.name, where: R.where });
        else if (st.q === 'got')
          s +=
            '\n' +
            dlg('journal.take-to', {
              item: R.item,
              who: lect(el).who,
              stair: DONS[el].stair,
              colleges: COLLEGES[DONS[el].college].name
            });
      }
    return s;
  }

  // Test → 🎬 Cutscenes: play one second errand's cutscene without doing the errand. `go` is the
  // viewer's helpers in js/explore.js (enter a map and wait, clear the street, stand the hero, enter a
  // door); kind is 'intro', 'payoff', 'stolen' (Rime's shawl taken) or 'handin'. Resolves when it's over.
  async function preview(api, go, el, kind) {
    const R = ERRANDS2[el],
      SC = window.ExploreErrandScenes;
    if (!R || !SC) return false;
    const q = Q(api);
    q.dons = q.dons || {};
    // as if the first errand were done and this one taken, its intro already seen (so onMap only places it)
    q.dons[el] = Object.assign(q.dons[el] || {}, { asked: true, done: true, q: 'done', q2: 'on', i2: 1 });
    q.dons[el].k2 = kind === 'stolen' ? 'stole' : 'paid';
    if (kind === 'handin') {
      if (!(await go.door('#don_' + el))) return false;
      return SC.handin(api, el, 'don_' + el);
    }
    if (!(await go.map(R.map))) return false;
    const at = SPOT2[el] || api.wizPos();
    go.clear(); // no Echo may start a fight mid-scene
    if (kind === 'intro') return SC.intro(api, el, R, at, lect(el).who);
    go.stand(at.x - 60, at.y + 40);
    return SC.payoff(api, el, at, { stole: kind === 'stolen' });
  }

  window.ExploreColleges = {
    preview,
    COLLEGES,
    CHOOSABLE,
    MEMBERS,
    DONS,
    MY_ROOMS,
    COMMISSION,
    ERRANDS,
    ERRAND_PAY,
    ERRANDS2,
    ERRAND2_PAY,
    collegeOf,
    mine,
    withCollege,
    meet,
    choose,
    doors,
    fellows,
    loreNote,
    journal,
    knows,
    title,
    sprite,
    face,
    absent,
    talk,
    onMap,
    inspect,
    extra
  };
})();
