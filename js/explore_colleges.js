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

  const T = 64;
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);
  const Year = () => window.ExploreYear || null;

  const COLLEGES = {
    founders: {
      name: "Founders' College",
      short: "Founders'",
      students: true,
      pitch:
        "The first college: the forty-one who founded the town, their bell for the dead, and Dr Penhallow's own. Old, plain, proud of it.",
      // what Founders' scholars say to a member of each college, the first time you speak
      to: {
        founders: "A Founders' man! Or woman. The bell will ring for you one day, you know. In a nice way.",
        orrin: "Orrin, is it? Careful people. We'd lend you a pen, but you'd only check it for curses.",
        lantern: 'Lantern. Well. Somebody has to be new.',
        none: 'Not one of ours. Not yet, perhaps.'
      }
    },
    orrin: {
      name: 'Orrin College',
      short: 'Orrin',
      students: true,
      pitch:
        'Named for the one councillor who voted no. The most careful scholars in Wrenford, and the most insufferable about it. By the bridge.',
      to: {
        founders: "Founders'. You ring a bell and call it grief. We wrote the footnotes.",
        orrin: 'Orrin! Good. Measure twice, cast once, and never in the street.',
        lantern: "Lantern. You'll get somebody killed one day, and we'll write the report.",
        none: 'No college? Orrin takes careful people. Think about it carefully.'
      }
    },
    lantern: {
      name: 'Lantern College',
      short: 'Lantern',
      students: true,
      pitch:
        "The newest: Wrenford's own, who never saw Corvanthe. The only college that looks forward, say its Fellows; the others say that's exactly the problem. The Lantern burns all night.",
      to: {
        founders: "Founders'. Lovely chapel. Very good at looking backwards.",
        orrin: 'Orrin. You lot spent an hour last week warding a door. It was open.',
        lantern: "Lantern! One of ours. Come and see the workshop when it's built. It'll be built.",
        none: 'No college yet? Lantern. Trust me. We have the light.'
      }
    },
    absent: {
      name: 'All Absent College',
      short: 'All Absent',
      students: false,
      pitch:
        'Fellows only, elected to remember: each keeps the work of a scholar lost in the Unweaving. The gate is always open.',
      to: {
        founders: "Founders'. You keep their names. We keep their work. Between us, perhaps, a person.",
        orrin: 'Orrin. Your founder kept nothing. We keep everything. One of us is wrong.',
        lantern: "Lantern. You never knew them. That's no fault of yours.",
        none: 'We take no students. We only remember them.'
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
  // front of the building). Names and art are the Year's (LECT, sprites/folk/lect_<element>.png).
  const DONS = {
    ice: {
      college: 'founders',
      stair: 'Staircase IV',
      x: 35.4,
      y: 33.0,
      sector: 'Frostmarket',
      lines: [
        '"Come in, close the door. No, the inner one. The fire is for show." Professor Rime is at her desk under a frost of papers. "A graduate. I remember your Ice paper. Or I remember someone\'s. Sit."',
        '"Frostmarket froze in the middle of a market day. The stalls are still laid out. Every apple still on them." She turns her cup. "I keep thinking someone will come back to buy one."',
        "\"Wards, wards, wards. Build them in what your foe can't cast. Seal them. I said it in my lecture and I'll say it at your funeral if you don't listen.\""
      ]
    },
    earth: {
      college: 'founders',
      stair: 'Staircase I',
      x: 25.2,
      y: 37.0,
      sector: 'the Quarry Ward',
      lines: [
        'Dr Barrow\'s rooms are mostly crates. She is sitting on one, labelling a rock. "Don\'t touch that. Or that. You can touch that one, it\'s a doorstop." She squints. "You\'ve graduated. Good. Then you can carry things."',
        '"The Quarry Ward was the oldest part of Corvanthe. There are cellars under it older than the city, and since the Unweaving the stone down there has been waking." She taps the rock. "Rocks shouldn\'t wake. These do."',
        '"Earth is magic, Physical was a mistake, and a ward stops a boulder. I have said this a thousand times. The dwarves of Stonedeep say it too, and they at least are listened to."'
      ]
    },
    arcane: {
      college: 'orrin',
      stair: 'Staircase B',
      x: 41.8,
      y: 19.0,
      sector: 'the Collegium',
      lines: [
        '"Ah. A graduate (see Lists, Degree, Recent)." Dr Nightingale looks up over a book with three other books open inside it. "Sit anywhere that isn\'t a footnote. Which is to say, stand."',
        '"The Collegium is where it started (see Word, Unweaving, the). Its library is still there, still shelved, still lit. Something keeps the lamps lit. Footnote: I would very much like to know what."',
        '"Arcane shares a glyph with every element. It is the element underneath. Footnote two: so is grief, I find, but that is not on the syllabus."'
      ]
    },
    water: {
      college: 'orrin',
      stair: 'Staircase C',
      x: 41.8,
      y: 21.0,
      sector: 'the Drowned Quarter',
      lines: [
        'Miss Wells\'s rooms are on the ground floor, by the river, and the carpet squelches. "Do sit. The chair\'s only a little damp. Everything is only a little damp."',
        '"The Drowned Quarter was the harbour, once. Now the Hollow runs out through it, and the houses stand in the water up to their windows." She looks at the river. "A ferryman\'s Echo still poles across the old basin. Every day. Nobody gets in."',
        '"In summer I teach from the punt stage. The students fall in. I think of it as a practical."'
      ]
    },
    fire: {
      college: 'lantern',
      stair: 'Staircase II',
      x: 8.6,
      y: 11.0,
      sector: 'Cindergate',
      lines: [
        '"Ha! A survivor!" Dr Pyle\'s rooms smell of singed wool. There is a scorch mark on the ceiling the shape of a man. "That\'s not me. That\'s my predecessor. Sit, sit."',
        '"Cindergate still burns, you know. Not the houses: the air. The forges were lit when the Word went out and nobody\'s put them out since." He rubs where his eyebrows were. "Professional jealousy, mostly."',
        '"Fire wants one thing: more. So do gleaners. So, I suspect, did the Council. Have a biscuit. They\'re only a bit burnt."'
      ]
    },
    lightning: {
      college: 'lantern',
      stair: 'Staircase III',
      x: 8.6,
      y: 13.0,
      sector: 'Spirewatch',
      lines: [
        'Dr Fulmer\'s rooms hum. Every lamp is a jar of something blue. "Mind the wires! Graduate, yes? Excellent, excellent. Have you come to help? Nobody ever comes to help."',
        '"Spirewatch. The observatory. It never stops storming over it now, not since the day. The bolts come down in a pattern, you know. I\'ve been writing it down. It\'s almost a sentence."',
        "\"The fastest working there is, and the greediest. Drink something, you've gone pale. That's normal in here. It's the air.\""
      ]
    },
    dark: {
      college: 'absent',
      stair: 'Staircase A',
      x: 46.6,
      y: 35.1,
      sector: 'Gloamside',
      lines: [
        'Dr Crowe\'s rooms are dark, and she is sitting in them. "Come in. You can light the lamp if you need to. I find I don\'t." It lights itself as you look for it.',
        '"I went into Gloamside, after. I came back out. Everyone asks what I saw, and I tell them: the lamplighter is still doing his rounds. He lights every lamp, and it stays dark." A pause. "He was very polite."',
        '"All Absent elected me to keep the work of a Fellow who studied endings. I keep it. I haven\'t finished it. I don\'t think she would want me to."'
      ]
    },
    air: {
      college: 'absent',
      stair: 'Staircase B',
      x: 46.6,
      y: 37.1,
      sector: 'the Heights',
      lines: [
        'Professor Drift is pacing. His rooms have a window open on every side, and every paper in them is weighted with a stone. "Come in, come in, mind the draught, there is always a draught."',
        '"The Heights float now, did you know? Whole houses, drifting over the Wound on nothing at all. My old rooms are up there. I saw them from the Wardgate once, going by." He stops pacing, for once. "The curtains were open."',
        '"I keep the papers of a Fellow who studied the winds. She left her notes mid-sentence. I have been trying for twenty years to guess the end of it."'
      ]
    }
  };
  // the commission: bring a lecturer spill of their element for their research, once
  const COMMISSION = { n: 4, pay: Money.s(30) };
  // your own rooms, up a staircase in your college's quad
  const MY_ROOMS = {
    founders: { stair: 'Staircase VII', x: 25.2, y: 33.0 },
    orrin: { stair: 'Staircase D', x: 41.8, y: 23.0 },
    lantern: { stair: 'the Lantern stair', x: 3.4, y: 15.6 }
  };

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
      '"First, the formality. Which college has offered you a place?" A list in a neat hand, three names on it. "All Absent takes no students. It only remembers them."\n\n' +
        CHOOSABLE.map(c => COLLEGES[c].name + ': ' + COLLEGES[c].pitch).join('\n\n'),
      CHOOSABLE.map(c => ({
        label: COLLEGES[c].name,
        fn: () => {
          Q(api).college = c;
          api.save();
          api.toast('You are a member of ' + COLLEGES[c].name + '. Your rooms: ' + roomsWhere(c) + '.');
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
        label: '🚪 ' + r.stair + ' (your rooms)',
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
  const knows = role => /^don_/.test(role) && !!DONS[role.slice(4)];
  const elOf = n => n.role.slice(4);
  function title(n, api) {
    const el = elOf(n);
    return withCollege(
      'Lecturer in ' + (el === 'arcane' || el === 'dark' ? 'the ' : '') + up(el) + ' (' + lect(el).who + ')',
      n.role,
      api
    );
  }
  const sprite = n => 'sprites/folk/lect_' + elOf(n) + '.png';
  const face = n => 'sprites/folk/lect_' + elOf(n) + '_face.png';
  const absent = () => false;
  function talk(n, api) {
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
        label: 'Is there any work going?',
        fn: () => {
          st.asked = true;
          api.save();
          say(
            '"Work? For a graduate?" ' +
              lect(el).who +
              ' brightens. "There is always research, and research wants material. Bring me ' +
              COMMISSION.n +
              ' pieces of ' +
              el +
              ' quintessence, from ' +
              D.sector +
              ' if you can stomach it, and the college will pay ' +
              Money.say(COMMISSION.pay) +
              '. It\'s a fair price. It is not, I admit, a generous one."'
          );
        }
      });
    else if (!st.done) {
      const have = api.spillOf ? api.spillOf(el) : 0;
      ch.push({
        label: 'Hand over ' + COMMISSION.n + ' ' + el + ' spill (' + have + ' carried)',
        disabled: have < COMMISSION.n,
        fn: () => {
          api.takeSpillOf(el, COMMISSION.n);
          st.done = true;
          api.addMoney(COMMISSION.pay);
          api.save();
          api.toast('+' + Money.say(COMMISSION.pay) + ' from ' + COLLEGES[D.college].name);
          say(
            'The crystals go into a drawer lined with ' +
              (el === 'fire' ? 'asbestos' : el === 'water' ? 'oilcloth' : 'felt') +
              '. "Splendid. I shall write you into a footnote." Coins, counted twice. "Come and see me when you\'re back from ' +
              D.sector +
              '. Tell me what it\'s like now. Nobody tells me anything."'
          );
        }
      });
    }
    ch.push({
      label: 'Ask about ' + D.sector,
      fn: () => say(D.lines[1])
    });
    ch.push({ label: 'Goodbye' });
    say(line, ch);
    return true;
  }

  // ── for the guides: the Fellows' rooms, once graduated (each with the door to lead to) ──
  function fellows(api) {
    if (api.mapId() !== 'wrenford') return [];
    const out = [];
    const c = mine(api);
    if (c && MY_ROOMS[c] && Q(api).stage >= 1)
      out.push({
        door: 'myrooms',
        ask: 'Where are my rooms?',
        name: 'Your rooms',
        say:
          '"Your rooms? ' +
          roomsWhere(c) +
          '. Through the gate and the porters will point; they always know where everyone sleeps."'
      });
    if (graduated(api))
      for (const el of Object.keys(DONS)) {
        const D = DONS[el];
        out.push({
          door: 'don_' + el,
          ask: 'Where are ' + lect(el).who + "'s rooms?",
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
      ? '\n\nYour college. ' + (MY_ROOMS[c] ? 'Your rooms are up ' + MY_ROOMS[c].stair + '.' : '')
      : '';
  }

  function journal(api) {
    const c = mine(api);
    if (!c) return '';
    let s = 'Of ' + COLLEGES[c].name + (MY_ROOMS[c] ? ' (your rooms: ' + MY_ROOMS[c].stair + ').' : '.');
    const q = Q(api);
    if (q.dons)
      for (const el of Object.keys(q.dons))
        if (q.dons[el].asked && !q.dons[el].done)
          s +=
            '\n' +
            lect(el).who +
            ' wants ' +
            COMMISSION.n +
            ' ' +
            el +
            ' spill for research (' +
            DONS[el].stair +
            ', ' +
            COLLEGES[DONS[el].college].name +
            ').';
    return s;
  }

  window.ExploreColleges = {
    COLLEGES,
    CHOOSABLE,
    MEMBERS,
    DONS,
    MY_ROOMS,
    COMMISSION,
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
    talk
  };
})();
