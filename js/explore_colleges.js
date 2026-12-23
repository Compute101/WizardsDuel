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
      x: 36.1,
      y: 32.7,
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
      x: 24.2,
      y: 35.7,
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
      x: 40.9,
      y: 16.7,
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
      x: 40.9,
      y: 19.6,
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
      x: 9.3,
      y: 10.5,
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
      x: 9.3,
      y: 13.5,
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
      x: 47.3,
      y: 35.3,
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
      x: 47.3,
      y: 38.3,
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
    founders: { stair: 'Staircase VII', x: 24.2, y: 32.7 },
    orrin: { stair: 'Staircase D', x: 40.9, y: 22.5 },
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
      where: "the old gleaners' camp inside Cindergate's gate",
      kind: 'a gleaner gang',
      offer:
        '"Anything else? Hm." Dr Pyle glances up at the scorch mark on the ceiling. "My predecessor, Dr Septimus Blaise. He went into Cindergate with the Ember Lens, a brass glass you could see the grain of a fire through, and came back without it. Or his eyebrows. Or, eventually, the rest of him." He coughs. "A gleaner gang has been selling it round Hollowmere as a curio. They camp in the old gleaners\' camp just inside the Wardgate. Get it back for Lantern. I don\'t mind how. Well. I mind a little."',
      remind: '"The Ember Lens. The gang in the old camp by the gate. Mind your eyebrows."',
      item: 'the Ember Lens',
      back: 'Dr Pyle holds the Lens up to his fire and goes very quiet. "Oh. Oh, look at it. It\'s not one flame at all, it\'s thousands, all wanting." He puts it in his breast pocket and pats it. "Septimus would have been unbearable about this. Thank you."'
    },
    air: {
      map: 'heights',
      name: 'The Last Page',
      where: 'over the square in the Heights, by the weathervane',
      kind: 'an Echo to bring down',
      offer:
        '"There is something." Professor Drift stops pacing. "Dr Euphemia Vantage, whose papers I keep. Her notes end mid-sentence. The last page blew away on the day, and the gleaners say there\'s a knot of wind in the Heights\' square that never settles, full of paper." He swallows. "Bring it down, gently if you can. I want to know how the sentence ends."',
      remind: '"The whirlwind over the Heights\' square, by the weathervane. Full of paper. Hers."',
      item: "Dr Vantage's last page",
      back: 'He reads it at the open window, twice. "...and so the wind is not a thing that moves, but the" — and then the edge of the page. Professor Drift laughs, and then he doesn\'t. "She ran out of paper. Twenty years, and she simply ran out of paper." He weights it with a stone, very carefully. "I shall finish it myself. Not today."'
    },
    lightning: {
      map: 'spirewatch',
      name: 'Catch a Bolt',
      where: "the fallen bell in Spirewatch's square",
      kind: 'a ritual',
      offer:
        '"Help? You\'ll help?" Dr Fulmer seizes your hand and shocks you. "Sorry. The bolts over Spirewatch fall in a pattern, I\'m sure of it, but I need one caught, held still, and read. I chalked a circle by the fallen bell before the Proctors made me come home. Stand in it, raise a ward, and let the storm find you. The ward holds the bolt; the bolt burns its glyphs into the cobbles. Write them down!" A pause. "Survive, ideally. Then write them down."',
      remind:
        '"My chalk circle by the fallen bell in Spirewatch. Ward up, and let it hit you. Write it down!"',
      item: 'the glyphs the bolt wrote',
      back: 'Dr Fulmer copies the glyphs onto the wall in blue chalk, beside a hundred others. "Ψ, ∇, ∇, ⊗... it repeats. It repeats! It isn\'t a sentence, it\'s a name, said over and over." He stares at it. "Whose name is the sky saying?" He doesn\'t notice you leave.'
    },
    arcane: {
      map: 'collegium',
      name: 'The Borrowed Thesis',
      where: 'the Collegium Library, in the first hall',
      kind: 'someone studying there',
      offer:
        '"Ah. Yes. A delicate matter (see Debts, Scholarly)." Dr Nightingale closes all four books. "My doctoral thesis. My student Imelda Lisle borrowed it to read in the Collegium Library, eleven years ago. She is, so far as anyone knows, still reading it. She writes to me now and then. The letters are footnotes." He looks out of the window. "Go and ask for it back. And ask her, if you would, who keeps the lamps lit."',
      remind: '"The Collegium Library, the first hall. Imelda Lisle. My thesis. And the lamps."',
      item: "Dr Nightingale's thesis",
      back: 'Dr Nightingale turns his thesis over and finds her notes in every margin, eleven years of them, in a smaller and smaller hand. "She\'s argued with every page," he says. "She\'s right on about half." He reads the last one and takes his spectacles off. "She lights the lamps. Of course she does. Footnote: somebody has to."'
    },
    water: {
      map: 'drowned_quarter',
      name: "The Ferryman's Echo",
      where: "the old ferry stage on the Drowned Quarter's jetty",
      kind: 'an Echo to bottle',
      offer:
        '"Would you? Oh, splendid." Miss Wells pulls a jar from under a dripping cushion: oilcloth, waxed, a cork the size of a fist. "The ferryman\'s Echo. He poles across the old basin every day and lets nobody aboard. Go to the ferry stage by the jetty and hail him. If he\'ll take you, ride. If he turns on you, as I rather fear, wear him down and bottle him, gently. I only want to ask him where he was going."',
      remind:
        '"The ferry stage by the jetty in the Drowned Quarter. Hail him. Bottle him if you must. Gently."',
      item: "the ferryman's Echo, bottled",
      back: 'Miss Wells holds the jar to her ear. The water inside slaps against the glass, like oars. "He\'s still rowing," she says softly. "Still trying to get somebody home." She sets it on the windowsill facing the river. "I\'ll let him out in the spring, where the Hollow meets the sea. He can row as far as he likes."'
    },
    earth: {
      map: 'quarry_ward',
      name: 'The Waking Stone',
      where: 'the stone yard in the Quarry Ward',
      kind: 'a ritual, then an Echo to bottle',
      offer:
        '"Good, you\'re still here. Carry this." Dr Barrow hands you a chalk stick and a sack. "The stone under the Quarry Ward is waking. I want a piece of it awake. Find the old stone yard, chalk a listening circle, and raise an Earth ward inside it: the stone answers wards, it thinks they\'re other stones. Whatever answers, knock it about until it\'s sleepy and put it in the sack." She pats the sack. "It\'s a strong sack."',
      remind: '"The stone yard in the Quarry Ward. Chalk, ward, listen, then sack whatever answers."',
      item: 'a waking stone, in a sack',
      back: "The stone sits on Dr Barrow's desk and is warm, and now and then it shifts. \"Look at that. Look at it! It's turning towards the Wound. All of them would, if they could.\" She wraps it in her scarf. \"Don't tell the dwarves of Stonedeep I've got one. They'll want it back, or they'll want me buried with it.\""
    },
    ice: {
      map: 'frostmarket',
      name: 'An Apple from Frostmarket',
      where: 'a market stall in Frostmarket',
      kind: 'something to fetch',
      offer:
        '"Something more?" Professor Rime turns her cup. "Bring me an apple from Frostmarket. One of the ones still on the stalls." She doesn\'t smile. "I know. But I have been thinking about those apples for twenty-two years, and I should like to hold one. How you come by it is your affair. The stallholders are still there, in their way."',
      remind: '"An apple. From a stall in Frostmarket. How you come by it is your affair."',
      item: 'a Frostmarket apple',
      back: null // what she says depends on how you came by it (iceBack)
    },
    dark: {
      map: 'gloamside',
      name: 'A Question for the Lamplighter',
      where: "the Lamplighter's House in Gloamside, by the west way in",
      kind: 'a word with someone',
      offer:
        '"There is one thing." Dr Crowe sits forward, into the dark. "The lamplighter. He was very polite, and I never asked him the one thing I wanted to. He lives in a house by Gloamside\'s west way in, now; the gleaners trade with him. Ask him what he lights the lamps for, when they stay dark. And bring me whatever he gives you." A pause. "He will give you something. He\'s like that."',
      remind:
        '"The Lamplighter\'s House, by Gloamside\'s west way in. Ask him what he lights the lamps for."',
      item: "the Lamplighter's jar of light",
      back: 'Dr Crowe holds the jar in her lap. The little light in it doesn\'t brighten the room at all; it just shines. "For the ones coming home," she repeats. "So they can see the way, even if we can\'t." She is quiet a long time. "I think that\'s what All Absent is. I think that\'s all we are." She sets the jar on the shelf beside her Fellow\'s papers.'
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
      where: 'the Molten Well in the Crucible',
      kind: 'an Echo to bring down',
      offer:
        "\"I've been looking through the Lens.\" Dr Pyle's eyes are red-rimmed. \"Every fire wants. Every one, except one. There's a flame in the Molten Well, past the Furnace Arch, that isn't wanting anything. It's working. The forge-master's Echo, still at his well, still tending it.\" He clears his throat. \"Lantern has been promising its students a workshop for twenty years. A forge needs a first fire. Bring me his ember, and we'll light it with that. He'd have liked that, I think. Take friends. He won't give it up.\"",
      remind: '"The Molten Well, in the Crucible. The forge-master\'s ember. Take friends."',
      item: "the Smith-Father's ember",
      back: "Dr Pyle cups the ember in both hands and it doesn't burn him. \"Look. It isn't wanting. It's just... ready.\" He sets it in an iron box lined with firebrick. \"Lantern's workshop. First fire. You'll come and see it lit? You must. Kiln Hartop's sister will be there. I've been paying her brother's pints for a month.\""
    },
    air: {
      map: 'drift',
      name: 'The Letter on the Desk',
      where: 'the rope bridge in the Drift, under the drifting houses',
      kind: 'a ritual to ride the wind',
      offer:
        '"My old rooms." Professor Drift has stopped pacing again. "They drift over the Wound now. I saw them go by from the Wardgate, with the curtains open, and I saw the desk." He swallows. "There was a letter on it. Unopened. It came the morning of the Word, in her hand, and I thought I would read it at lunch." He doesn\'t look at you. "The gleaners say the houses drift low by the rope bridge in the Drift. If you raised a ward into the updraught, the wind would carry you up. Air wards do that. I wrote the paper."',
      remind:
        '"The rope bridge in the Drift. Ride an Air ward up the updraught to my rooms. The desk. The letter."',
      item: "Dr Vantage's letter",
      back: 'Professor Drift holds the letter a long time before he opens it. He reads it at the window. Then he laughs, a real laugh, and wipes his eyes. "She says my paper on the trade winds is wrong. Three pages of why. And then: \'Come up to the Heights on Sunday and I\'ll show you.\'" He folds it into his breast pocket. "Twenty years late for Sunday. I\'ll still go. Not today."'
    },
    lightning: {
      map: 'conductory',
      name: 'Say It Back',
      where: 'the great coil in the Conductory',
      kind: 'a ritual',
      offer:
        '"The name." Dr Fulmer hasn\'t slept, by the look of the wall. "It\'s a name, said over and over, and I think it\'s waiting for an answer. Past Spirewatch, in the Conductory, there\'s the great coil the Council built to listen to the sky. Strike it with the whole name, every glyph, as hard as you can strike, and the sky will hear it said back." He grips your arm. No shock, this time. "Bring me what it answers. And then, please, let me sleep."',
      remind:
        '"The great coil in the Conductory. Strike it with the whole name, the outer ring, everything you\'ve got."',
      item: "the sky's answer",
      back: "The answer is a lump of glass, fused from the Conductory's cobbles, and the glyphs inside it are different. Dr Fulmer turns it to the lamp. \"∇... ⊗... it isn't the name again. It's a word. It's, I think it's 'here'.\" He sits down on the floor among his wires. \"It heard us. Somebody up there heard us.\" He is asleep before you reach the door."
    },
    arcane: {
      map: 'old_schools',
      name: 'The Unshelved Lectures',
      where: 'the scroll racks in the Old Schools',
      kind: 'a manuscript to win back',
      offer:
        '"Imelda wrote to me (see Footnotes, Pleased)." Dr Nightingale taps a letter in a tiny hand. "She says the Old Schools, past the Collegium, have come unshelved. The books fly. Among them are the lecture notes of my own supervisor, Professor Lumley, who taught me everything I mis-remember." He sets the letter down. "They will not want to be shelved again. Books seldom do. Bring the notes home, and bring company. Footnote: a great deal of company."',
      remind:
        '"The scroll racks in the Old Schools. Professor Lumley\'s notes, among the flying books. Bring company."',
      item: "Professor Lumley's lecture notes",
      back: 'Dr Nightingale opens the notes and a moth flies out. "Lecture One. \'Gentlemen, and Miss Agnes, there is no such thing as a single element.\'" He reads on, very still. "She was right. She was right all along, and I footnoted her." He shelves the notes beside his thesis, then takes them down again and holds them. "Thank you. See also: gratitude."'
    },
    water: {
      map: 'sunken_harbour',
      name: 'Where the Ferry Went',
      where: 'the Sea-God statue in the Sunken Harbour',
      kind: 'someone studying there',
      offer:
        '"He keeps rowing." Miss Wells has the jar on her desk; it slaps like oars. "But where to? Nobody I ask knows. There\'s an old woman who takes soundings in the Sunken Harbour, past the Drowned Quarter, by the Sea-God. Ysella Brine. She\'s charted that harbour every day since it sank. If anyone knows where the ferry ran, she does. Tell her about him. She likes a story. She likes a story more than tea, which is saying something for a woman who lives in a boat."',
      remind: '"Ysella Brine, by the Sea-God in the Sunken Harbour. Ask where the ferry ran."',
      item: "Ysella Brine's chart of the ferry's run",
      back: 'Miss Wells spreads the chart on her wet carpet. A dotted line runs from the old stage, round the basin, and out past the harbour mouth, to a mark in the sea with no name. "That\'s where the families went," she says. "On the day. The ones who got out by boat." She looks at the jar. "He was taking them to the ships. He\'s still taking them." She is very quiet. "In the spring, I\'ll let him out there."'
    },
    earth: {
      map: 'deep_cut',
      name: "The Fallen Face's Eye",
      where: 'the Fallen Face in the Deep Cut',
      kind: 'a gang with a relic',
      offer:
        '"Vandals." Dr Barrow puts down a hammer with great care. "In the Deep Cut, past the Quarry Ward, there is a giant\'s face fallen out of the old wall, the Fallen Face, older than Corvanthe. Its eyes are worked lodestone. And a hedge-witch\'s crew is chiselling one out to sell." She hands you a sack. A smaller one. "Stop them. Bring me the chip they\'ve taken, and their chisel, so they can\'t take another. Talk, pay, or knock them about: I\'m a geologist, not a magistrate."',
      remind: '"The Fallen Face in the Deep Cut. The hedge-witch\'s crew. The chip and the chisel."',
      item: "the Fallen Face's chip, and the chisel",
      back: 'Dr Barrow fits the chip against a drawing of the Face, and it is warm, and it turns, slowly, towards the Wound. "It\'s an eye. It still sees." She wraps it in her scarf beside the waking stone, and the two of them shift, as if to look at each other. "I am going to need a bigger desk. And possibly a priest."'
    },
    ice: {
      map: 'winter_fair',
      name: "Professor Rime's Shawl",
      where: 'the fur tent at the Winter Fair',
      kind: 'something to fetch, with a choice',
      offer:
        '"I was at the Winter Fair, that day." Professor Rime says it to her cup. "I left a shawl on a sled of furs by the fur tent. Blue, with an R on it. My mother made it." She turns the cup. "I ran. I didn\'t go back for it. The Fair is past Frostmarket, deeper in, and the stallholders there are stronger, and colder." A pause. "Bring it home. And you know what I\'ll say about paying."',
      remind:
        '"The fur tent at the Winter Fair. A blue shawl, an R on it. You know what I\'ll say about paying."',
      item: "Professor Rime's shawl",
      back: null // what she says depends on how you came by it (iceBack2)
    },
    dark: {
      map: 'necropolis',
      name: "The Fellow's Last Chapter",
      where: 'the grand tomb in the Necropolis',
      kind: 'a ritual',
      offer:
        '"The Fellow whose work I keep." Dr Crowe is holding the Lamplighter\'s jar. "She studied endings. Her last chapter isn\'t in her papers. She took it with her, into the Necropolis past Gloamside, and had it chained to the door of the grand tomb, where she meant to finish it." The jar brightens a little. "The chain is woven, not forged. Unweave it, a dispel, a strong one, and bring me the chapter. I want to know how she thought it ended. I suspect she didn\'t either."',
      remind:
        '"The grand tomb in the Necropolis. A woven chain on the door. Unweave it, and bring me the chapter."',
      item: "the Fellow's last chapter",
      back: 'Dr Crowe reads the last chapter by the Lamplighter\'s light. It is three pages long, and the last page is blank but for a heading: On What Comes After. "She left it for me," Dr Crowe says. "She left it blank for me." She takes up her pen, and for the first time since you\'ve known her she lights her own lamp. "Close the door on your way out. I have work."'
    }
  };
  function iceBack2(st) {
    return st.k2 === 'paid'
      ? 'Professor Rime puts the shawl round her shoulders, frost and all. "You left something for it." She almost smiles. "Of course you did. Twice now." She sits a while in the shawl. "My mother would have liked you. She liked people who paid."'
      : 'Professor Rime takes the shawl and shakes the frost out of it. "They came at you again." She looks at you over it. "Twice. You\'ve been told." She folds it, very neatly, and keeps it on her knee. "Thank you, all the same. It\'s warm. It shouldn\'t be, after twenty-two years in the snow. It\'s warm."';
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
    errandChoices(el, st, api, say).forEach(c => ch.push(c));
    // a companion with you who's ready for a lesson can study this element here (docs/companion-growth-design.md)
    if (api.teachChoices) api.teachChoices({ elem: el, who: lect(el).who }).forEach(c => ch.push(c));
    ch.push({
      label: 'Ask about ' + D.sector,
      fn: () => say(D.lines[1])
    });
    ch.push({ label: 'Goodbye' });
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
          label: 'Is there anything else I can do?',
          fn: () =>
            say(R.offer, [
              {
                label: "I'll go (" + R.name + ')',
                fn: () => {
                  st.q = 'on';
                  api.save();
                  api.toast('New errand: ' + R.name + '. ' + up(R.where) + '.');
                }
              },
              { label: 'Not now' }
            ])
        }
      ];
    if (st.q === 'on') return [{ label: 'About ' + R.name + '…', fn: () => say(R.remind) }];
    if (st.q === 'done') return errand2Choices(el, st, api, say);
    if (st.q === 'got')
      return [
        {
          label: 'Hand over ' + R.item,
          fn: () => {
            st.q = 'done';
            api.addMoney(ERRAND_PAY);
            api.addPotions(1);
            if (api.compXp) api.compXp(90);
            api.save();
            api.toast('+' + Money.say(ERRAND_PAY) + ' and a potion from ' + COLLEGES[DONS[el].college].name);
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
          label: 'Is there anything more? (deeper in)',
          fn: () =>
            say(R.offer, [
              {
                label: "I'll go (" + R.name + ')',
                fn: () => {
                  st.q2 = 'on';
                  api.save();
                  api.toast('New errand: ' + R.name + '. ' + up(R.where) + '.');
                }
              },
              { label: 'Not now' }
            ])
        }
      ];
    if (st.q2 === 'on') return [{ label: 'About ' + R.name + '…', fn: () => say(R.remind) }];
    if (st.q2 === 'got')
      return [
        {
          label: 'Hand over ' + R.item,
          fn: () => {
            st.q2 = 'done';
            api.addMoney(ERRAND2_PAY);
            api.addPotions(2);
            if (api.compXp) api.compXp(150);
            api.save();
            const thanks = () => {
              api.toast(
                '+' + Money.say(ERRAND2_PAY) + ' and 2 potions from ' + COLLEGES[DONS[el].college].name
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
      ? 'Professor Rime holds the apple in both hands. It is still frozen through, perfect, red under the frost. "You paid for it." She looks at you for a long moment. "Of course you did. A penny on the stall. Somebody will come back for it." She sets the apple on the windowsill, where the cold can keep it. "Thank you."'
      : 'Professor Rime turns the apple over. It is still frozen through, perfect. "You took it." She doesn\'t sound angry. "They came at you, I suppose. They would. It was all they had left to mind." She sets it on the windowsill. "I\'d have paid, you know. Next time, pay."';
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
        msg +
          ' Take it to ' +
          lect(el).who +
          ' (' +
          DONS[el].stair +
          ', ' +
          COLLEGES[DONS[el].college].name +
          ').'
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
        onWin: () =>
          got(
            api,
            'air',
            'The whirlwind comes apart in a slither of paper, and one page drifts down into your hand.'
          )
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
        text: 'A circle of chalk glyphs on the cobbles, half washed out by the rain, with copper tacks hammered in at the four quarters. Over Spirewatch the storm grinds on.'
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
        text: 'A mooring post with a ring, and a board nailed to it: FERRY, 1d. A bell hangs from the post, green with weed. Out on the basin, a long shape poles slowly across the drowned houses.'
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
        text: 'Cut blocks stacked where the masons left them, and a bare patch of ground between them, flat and swept by the wind. The stone here is warm to the touch.'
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
        text: 'A basket of apples under a rime of frost, every one perfect and red, every one frozen hard as glass. A slate propped against it still says APPLES 1d EACH. Behind the stall, something stands very still, watching its goods.'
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
      onWin: () =>
        got(
          api,
          'water',
          'The ferryman shrinks to a swirl of water, and you get the cork in on the third try.'
        )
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
      onWin: () =>
        got(
          api,
          'earth',
          'The stone thing slumps into a heap of warm rubble. One piece is still turning over, slowly. It goes in the sack.'
        )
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
        'The forge-master gutters out, and in the slag where he stood one coal still glows, steady, not wanting anything. You lift it in tongs of ward.'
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
        text: 'Here, by the rope bridge, the wind comes straight up out of the Wound, warm and steady, and lifts the dust off the cobbles in a column. Overhead the drifting houses go by, close enough to read the numbers on the doors.'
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
        text: "The Council's listening coil, three storeys of copper wound on iron, humming to itself. A circle is cut into the paving before it, where the operators stood to strike it. Every so often the coil clicks, like a word with no one to say it to."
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
        'The flying books drop like shot birds. One bundle, tied with a faded ribbon, lands at your feet: LUMLEY, LECTURES, in a firm hand.'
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
        text: 'A sled piled with furs by the fur tent, every hair stiff with frost. Over the top, folded as if somebody meant to come straight back, lies a blue shawl with an R worked in the corner. Round the tent, tall figures of rime stand at their stalls, waiting for customers.'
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
        text: "A slim bound manuscript hangs at the grand tomb's door, held there by a chain that isn't iron: it's woven, of something dark that moves when you don't look at it. On the cover, in ink: Chapter the Last."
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
        air: "\n\nRaise a ward into the updraught (the middle ring) and let the wind carry you up to Professor Drift's rooms.",
        lightning:
          '\n\nStand in the circle and strike the coil with the whole name: the outer ring, everything you have.',
        dark: '\n\nUnweave the chain: a dispel, the middle ring.'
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
          (own ? '' : '\n\n(You never studied ' + up(el) + '. Your own ' + up(e) + ' will have to do.)'),
        [
          {
            label:
              (el === 'air'
                ? 'Raise the ward'
                : el === 'lightning'
                  ? 'Strike the coil'
                  : 'Unweave the chain') + (e ? ' (' + up(e) + ')' : ''),
            fn: async () => {
              const ok = await api.practise(cast);
              if (!ok) {
                api.toast(
                  {
                    air: 'The ward thins, and the wind sets you down on the cobbles with a bump. Try again.',
                    lightning: 'The strike falls short, and the coil only clicks. Try again.',
                    dark: 'The chain tightens and slips back into its weave. Try again.'
                  }[el]
                );
                return;
              }
              api.dropProp('2_' + el);
              got2(
                api,
                el,
                {
                  air: 'The wind takes you up inside your ward, past the drifting chimneys, to an open window with the curtains blowing. The desk is there. So is the letter, unopened. You come down slowly, holding it.',
                  lightning:
                    'The coil drinks the strike and the whole Conductory goes white. When you can see again, there is a lump of new glass in the circle, still warm, with glyphs inside it.',
                  dark: 'The chain comes undone strand by strand, like a sentence unsaid, and the chapter drops into your hands.'
                }[el]
              );
            }
          },
          { label: 'Not yet' }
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
          label: 'Leave a potion on the sled, for the cold',
          disabled: potions < 1,
          fn: () => {
            api.addPotions(-1);
            st.k2 = 'paid';
            take(
              'You leave a potion among the furs and lift the shawl. Round the tent, the rime figures turn back to their stalls, as if a sale had been made.'
            );
          }
        },
        {
          label: 'Leave 2 cinderglass, something warm (' + glass + ' carried)',
          disabled: glass < 2,
          fn: () => {
            api.takeSpillOf('fire', 2);
            st.k2 = 'paid';
            take(
              'You set two cinderglass in the furs, and the frost on the sled softens around them. Round the tent, the rime figures turn back to their stalls.'
            );
          }
        },
        {
          label: 'Just take it',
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
                win: 'The rime figures break apart in the snow. The shawl is stiff with frost, and it smells, faintly, of lavender.',
                loseTitle: 'Not Yours',
                lose: "You come round in the snow by the Fair's edge. The shawl is back on the sled, folded, waiting for somebody else."
              },
              onWin: () => {
                st.k2 = 'stole';
                take("You have Professor Rime's shawl.");
              }
            })
        },
        { label: 'Leave it' }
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
      const lines = [
        'An old woman in a sea-green coat is letting a weighted line down into the water, counting under her breath. "Forty-one. Hush. Forty-two."',
        '"Deeper by a hand since spring. The Wound breathes out, the harbour breathes in." She writes it down. "Somebody has to keep count."',
        '"Give my regards to Miss Wells. She has the only good ear for water in Wrenford."'
      ];
      st && (st.ys = (st.ys || 0) + 1);
      say(lines[((st && st.ys) || 0) % lines.length]);
      return true;
    }
    const chart = () => {
      api.dropNpc('dq2_water');
      got2(api, 'water', "Ysella Brine's chart of the ferry's run, rolled in oilcloth.");
    };
    say(
      'An old woman sits on the Sea-God\'s plinth with a sounding line, a notebook and a kettle on a little spirit stove, entirely at home. "Visitors! Tea? No, you\'ve come for something. Everyone comes for something, and nobody brings biscuits."',
      [
        {
          label: 'Tell her about the ferryman in the jar',
          fn: () =>
            say(
              'You tell her: the stage, the bell, the man of river who wouldn\'t take passengers, the jar on Miss Wells\'s desk that slaps like oars. Ysella listens with her eyes shut. "Old Coble," she says at last. "He ran the ferry forty years. Always a penny, and never took it off a child." She opens her notebook to a page of soundings and pencil lines. "On the day he ran families out to the ships at the harbour mouth. Back and forth, back and forth. I watched him from the Customs roof." She tears out the page and rolls it up. "That\'s where he was going. You tell Miss Wells. And you tell Coble, when she lets him out, that I said well rowed."',
              [{ label: 'Take the chart', fn: chart }]
            )
        },
        {
          label: 'Ask where the ferry ran',
          fn: () =>
            say(
              '"Hah. That\'s a question with a story on the end of it, and I want the story first." She pours herself tea. "Who\'s asking? And why now, after twenty years?"'
            )
        },
        { label: 'Leave her to her soundings' }
      ]
    );
    return true;
  }

  // Mother Greer's crew at the Fallen Face (the earth hedge-witch's painted figure, rogue_1)
  function greerTalk(n, api) {
    const st = ST(api, 'earth'),
      t = title(n, api);
    const say = (x, ch) => api.dialog(t, x, ch || []);
    if (!st || st.q2 !== 'on') {
      say('"It\'s a big face, dearie. Plenty to go round. Go and find your own."');
      return true;
    }
    const done = () => {
      api.dropNpc('dq2_earth');
      got2(
        api,
        'earth',
        "The lodestone chip, still warm and turning slowly, and a mason's chisel with its edge worn blue."
      );
    };
    const ours = mine(api) === DONS.earth.college;
    say(
      'An old woman in ochre robes with antlers on her staff sits on the Fallen Face\'s cheek, a chisel in one hand and a chip of dark, shining stone in the other. Her crew loaf about the giant\'s jaw. "A scholar! Come to see the eye? It sees, you know. It\'s looking at you now." She holds up the chip. "Worth more than your college, this. Two crowns, and it\'s yours, chisel and all."',
      [
        {
          label: 'Pay 2 crowns',
          disabled: api.purse() < Money.c(2),
          fn: () => {
            api.addMoney(-Money.c(2));
            say(
              '"Lovely doing business." She drops the chip and the chisel in your hands. "Mind it doesn\'t stare too long."'
            );
            done();
          }
        },
        {
          label: 'Trade 4 lodestone (' + api.spillOf('earth') + ' carried)',
          disabled: api.spillOf('earth') < 4,
          fn: () => {
            api.takeSpillOf('earth', 4);
            say(
              'She counts the lodestone twice, sniffing each one. "Quintessence. Now that I can sell without anybody asking where it came from." The chip and the chisel are yours.'
            );
            done();
          }
        },
        {
          label: lect('earth').who + ' sends her regards',
          fn: () =>
            ours
              ? (say(
                  '"Barrow? Little Agnes Barrow?" Mother Greer lowers the chisel. "She sat my geology paper. Failed it, the cheek, and she was right to." She sighs and hands everything over. "Tell her the eye\'s the left one, and she\'ll want to keep it out of the sun. And tell her Ottilie Greer says she\'s sorry."'
                ),
                done())
              : say(
                  '"And I send her mine. Does that make us square?" Her crew laugh. "Two crowns, scholar. Or go and get a letter from her."'
                )
        },
        {
          label: 'Take it from her',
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
                win: 'Mother Greer\'s crew scramble off down the Cut. She leaves the chip and the chisel on the giant\'s cheek and waves her antlers at you from the far side. "No manners, scholars!"',
                loseTitle: 'Chiselled',
                lose: 'You come round with your head against the Fallen Face\'s chin. Mother Greer is back at work on the eye. "Still two crowns, dearie."'
              },
              onWin: done
            })
        },
        { label: 'Leave' }
      ]
    );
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
        api.toast(lect(el).who + "'s errand: " + R.name + ', ' + R.where + '.');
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
        } else api.toast(lect(el).who + "'s errand: " + R.name + ', ' + R.where + '.');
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
        say(L[0], 'The circle is scuffed and broken. Whatever answered is still about. Find it.');
        return true;
      }
      say(
        L[0],
        L[1] +
          (el === 'lightning'
            ? '\n\nStand in the circle and raise a ward strong enough to hold a bolt (the middle ring).'
            : '\n\nChalk the listening circle and raise an Earth ward inside it.') +
          (own
            ? ''
            : '\n\n(You never studied ' + up(el) + '. A ward of your own ' + up(e) + ' will have to do.)'),
        [
          {
            label: 'Raise the ward (' + up(e) + ')',
            fn: async () => {
              const ok = await ritual(api, el, el === 'lightning' ? 2 : 1);
              if (!ok) {
                api.toast(
                  el === 'lightning'
                    ? 'The ward frays, and the bolt cracks into the cobbles beside you. Try again.'
                    : 'The ward slips, and the stone goes quiet. Try again.'
                );
                return;
              }
              if (el === 'lightning') {
                api.dropProp('lightning');
                got(
                  api,
                  'lightning',
                  'The bolt hits your ward and stays: a knot of white fire, writing glyphs into the wet cobbles round you before it lets go. You copy them down with shaking hands.'
                );
              } else {
                st.k = 'woke';
                api.save();
                api.toast('The ground answers. Something heaves itself up out of the stone yard.');
                woke(api, at);
              }
            }
          },
          { label: 'Not yet' }
        ]
      );
      return true;
    }
    if (el === 'water') {
      if (st.k === 'hailed') {
        say(L[0], 'The bell is still swinging. The ferryman is here, and he is not taking passengers.');
        return true;
      }
      say(L[0], L[1], [
        {
          label: 'Ring the bell and hail the ferry',
          fn: () => {
            st.k = 'hailed';
            api.save();
            say(
              'The Ferryman',
              'The bell clanks, muffled by weed. Out on the basin the long shape stops, turns, and poles towards you, faster than water should allow. It is a man made of the river, with a pole of the river, and he looks at you with nothing at all. "Nobody," he says, like a wave breaking, "gets in." Then he steps off his ferry.'
            );
            hailed(api, at);
          }
        },
        { label: 'Not yet' }
      ]);
      return true;
    }
    if (el === 'ice') {
      const have = api.purse() >= 1;
      say(L[0], L[1], [
        {
          label: 'Leave a penny on the slate and take one',
          disabled: !have,
          fn: () => {
            api.addMoney(-1);
            st.k = 'paid';
            api.dropProp('ice');
            got(
              api,
              'ice',
              'You set a penny on the slate and lift an apple. Behind the stall, the still figure inclines its head, once, like a shopkeeper. Somewhere a little bell rings, though there is no door.'
            );
          }
        },
        {
          label: 'Just take one',
          fn: () =>
            api.battle({
              title: 'Stop, thief!',
              foes: [
                { key: 'echo_ice_weak', level: 1, name: 'The Stallholder' },
                { key: 'echo_ice_weak', level: 1, name: 'The Market' }
              ],
              text: {
                winTitle: 'Sold',
                win: 'The frozen shapes crack and fall, and the market is still again. The apple is cold enough to burn your hand.',
                loseTitle: 'Not for Sale',
                lose: 'You come round in the snow, empty-handed. The apple is back in its basket, under the frost.'
              },
              onWin: () => {
                st.k = 'stole';
                api.dropProp('ice');
                got(api, 'ice', 'You have an apple from Frostmarket.');
              }
            })
        },
        { label: 'Leave it' }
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
      say('"Move along, scholar. Nothing here for you."');
      return true;
    }
    const lens = () => {
      api.dropNpc('dq_fire');
      got(
        api,
        'fire',
        'The Ember Lens: brass, warm, and through it the camp fire is a thousand little fires, all wanting.'
      );
    };
    const lantern = mine(api) === 'lantern';
    say(
      'A man in a scorched leather apron is sitting on an upturned crate by the old camp\'s fire, turning a brass lens in his fingers. Two of his crew lounge about, not quite casually. "Scholar, is it? Come to buy a curio?" He holds up the lens. "Pretty, eh? Pulled it off a dead man in the Burning Line. Two crowns in Hollowmere. For you, one."',
      [
        {
          label: 'Pay a crown for it',
          disabled: api.purse() < Money.c(1),
          fn: () => {
            api.addMoney(-Money.c(1));
            say('"Pleasure." He tosses it over. "Mind, it gets hot."');
            lens();
          }
        },
        {
          label: 'Trade 3 cinderglass for it (' + api.spillOf('fire') + ' carried)',
          disabled: api.spillOf('fire') < 3,
          fn: () => {
            api.takeSpillOf('fire', 3);
            say('He weighs the crystals and grins. "Now that\'s real money." The lens is yours.');
            lens();
          }
        },
        {
          label: 'It belongs to Lantern College',
          fn: () =>
            lantern
              ? (say(
                  '"Lantern?" He looks at you properly for the first time. "My little sister\'s at Lantern. Scholarship girl. Writes home about the workshop they keep not building." He sighs and hands it over. "Tell Dr Pyle that Kiln Hartop says he owes him a pint. He won\'t know why. He\'ll pay it."'
                ),
                lens())
              : say(
                  '"Does it now." His crew laugh. "And I belong to the Queen of the Wolf Sea. One crown, scholar, or move along."'
                )
        },
        {
          label: 'Take it from him',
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
                win: 'The crew scatter into the ruins. Kiln Hartop throws the lens at your head on his way out; you catch it.',
                loseTitle: 'Moved Along',
                lose: 'You come round by the cold camp fire. The Hartop crew are still there, and Kiln is still turning the lens in his fingers. "Still one crown," he says.'
              },
              onWin: lens
            })
        },
        { label: 'Leave' }
      ]
    );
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
      const lines = [
        'Imelda Lisle is reading by lamplight, a pencil behind each ear. "Shh. No, it\'s fine. Nobody else comes. You may shush me instead, if you like."',
        '"I\'m on the third shelf of the east bay now. Eleven more bays. I think I shall be done in about forty years, if nobody writes anything new." She brightens. "Nobody in here does."',
        '"Give Dr Nightingale my love. And tell him chapter six is still wrong."'
      ];
      st && (st.il = (st.il || 0) + 1);
      say(lines[((st && st.il) || 0) % lines.length]);
      return true;
    }
    const hand = () => got(api, 'arcane', "Dr Nightingale's thesis, eleven years of margins.");
    say(
      'A woman in teal robes sits cross-legged on a library table, a book open on her knees and three more open round her like a fort. Every lamp in the hall is lit. "Oh! A person. Hello. Are you real? Sorry, one has to ask in here." She peers at your gown. "A graduate. Who sent you? No: let me guess. Footnote, footnote, see also."',
      [
        {
          label: 'Dr Nightingale would like his thesis back',
          fn: () =>
            say(
              '"Would he." She lays a hand flat on a fat bound volume. "Tell me what\'s happening outside first. I haven\'t been out in eleven years. Is it still Thursday?"',
              [
                {
                  label: 'Tell her about Wrenford',
                  fn: () => {
                    say(
                      '"A town of scholars, with a bridge and a market and a man who sells pies on a Tuesday." Her eyes shine. "Oh, I should like a pie." She hands you the thesis. "Take it. I\'ve argued with every page. He\'ll hate it. Tell him I said chapter six is wrong."'
                    );
                    hand();
                  }
                },
                {
                  label: 'Tell her the truth about Corvanthe',
                  fn: () => {
                    say(
                      'You tell her about the Wound, the Echoes, the gleaners. She listens without moving. "Yes," she says at last. "I could hear it, from in here. Like the sea." She hands you the thesis. "He\'ll want this back before I\'m gone too. Take it."'
                    );
                    hand();
                  }
                }
              ]
            )
        },
        {
          label: 'Who keeps the lamps lit?',
          fn: () =>
            say(
              'She looks round at them, all burning steadily. "Me," she says, surprised you need to ask. "Every evening. Somebody has to, or they\'d never find their places again." She turns a page. "Footnote: I don\'t know who they are."'
            )
        },
        { label: 'Leave her to her reading' }
      ]
    );
    return true;
  }

  // a choice for someone another module owns (js/explore.js asks for the Lamplighter's)
  function extra(role, api) {
    if (role !== 'lamplighter') return [];
    const st = ST(api, 'dark');
    if (!st || st.q !== 'on') return [];
    return [
      {
        label: 'Ask what he lights the lamps for (Dr Crowe asks)',
        fn: () => {
          api.dialog(
            'The Lamplighter',
            '"Dr Crowe! The lady in the dark. I remember her. She was very polite." He thinks about it, his light dimming and brightening. "For the ones coming home," he says. "The lamps don\'t light the street any more. But they show the way, to them, if they ever come back. Somebody has to keep the way lit." He takes a little glass jar from his coat, and pours into it a little of his own light. "For her shelf. So she can see the way too."',
            []
          );
          got(api, 'dark', "The Lamplighter's jar of light.");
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
    if (q.dons)
      for (const el of Object.keys(q.dons)) {
        const st = q.dons[el],
          R = ERRANDS[el];
        if (!R) continue;
        const R2 = ERRANDS2[el];
        if (R2 && st.q2 === 'on') s += '\n' + lect(el).who + "'s errand, " + R2.name + ': ' + R2.where + '.';
        else if (R2 && st.q2 === 'got')
          s +=
            '\nTake ' +
            R2.item +
            ' to ' +
            lect(el).who +
            ' (' +
            DONS[el].stair +
            ', ' +
            COLLEGES[DONS[el].college].name +
            ').';
        if (st.q === 'on') s += '\n' + lect(el).who + "'s errand, " + R.name + ': ' + R.where + '.';
        else if (st.q === 'got')
          s +=
            '\nTake ' +
            R.item +
            ' to ' +
            lect(el).who +
            ' (' +
            DONS[el].stair +
            ', ' +
            COLLEGES[DONS[el].college].name +
            ').';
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
