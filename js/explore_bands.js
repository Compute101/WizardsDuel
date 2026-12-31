// ═══════════════════════════════════════════════════════════════════
//  EXPLORE BANDS — the gleaner warbands (step 6 of docs/world-design.md).
//  Rival crews who scavenge Corvanthe for spill. Each works one map: it
//  walks the streets, hunts Echo groups (and wins or loses), carries what
//  it has gleaned, and meets you. A 'toll' crew wants paying to let you
//  pass; a 'hostile' one comes at you on sight. Beat a crew and its purse
//  and haul are yours; lose and it takes half of yours. A broken crew is
//  back, with new blood, after BAND_RULES.respawnMs.
//  This file is data and small pure helpers; js/explore.js runs them.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const dlg = Dialogue.book('gleaner-crews'); // the words: dialogue/gleaner-crews.md
  const BAND_RULES = {
    wander: 58,
    chase: 104,
    sight: 250,
    touch: 34, // px/s and px (you walk at 175, so you can outrun them)
    respawnMs: 20 * 60 * 1000,
    tollMs: 10 * 60 * 1000, // a broken crew regroups; a paid toll lasts
    hunt: 0.6, // chance a crew heads for the nearest Echo group when it picks a new way
    clashMs: 2600, // how long a fight with Echoes lasts on the map
    purse: [14, 24, 38, 56], // shillings a crew carries, by level (js/money.js)
    toll: [6, 10, 15, 22], // shillings, by level
    robPurse: 0.5,
    robSpill: 0.5 // what they take when they beat you
  };
  // level: SURVIVAL_LEVELS index (0 recruit … 3 champion). bandit: the hostile crews' leader, a bandit mage
  // painted from the NPC-only eyepatch figures (js/explore_hero.js); js/explore.js makes the look (nudged off
  // yours), registers it as 'bandit_<id>' and sets the crew's `wizard` to that key. Beating the crew wins
  // their staff's topper. (A crew may still carry a roster `wizard` key instead.)
  const BANDS = [
    {
      id: 'roadwardens',
      map: 'corvanthe_road',
      name: 'the Roadwardens',
      mood: 'toll',
      level: 0,
      members: ['soldier', 'soldier'],
      col: '#9aa4b4',
      leader: 'Sergeant Brask',
      toll: dlg('BANDS.roadwardens.toll'),
      beaten: dlg('BANDS.roadwardens.beaten')
    },
    {
      id: 'ashen_crows',
      map: 'cindergate',
      name: 'the Ashen Crows',
      mood: 'toll',
      level: 0,
      members: ['soldier', 'archer'],
      col: '#c8643c',
      leader: 'Corla Vane',
      toll: dlg('BANDS.ashen_crows.toll'),
      beaten: dlg('BANDS.ashen_crows.beaten')
    },
    {
      id: 'kettle_boys',
      map: 'cindergate',
      name: 'the Kettle Boys',
      mood: 'hostile',
      level: 1,
      members: ['soldier', 'halberdier', 'archer'],
      col: '#e0402a',
      leader: 'Big Kettle',
      shout: dlg('BANDS.kettle_boys.shout'),
      beaten: dlg('BANDS.kettle_boys.beaten')
    },
    {
      id: 'kite_lords',
      map: 'heights',
      name: 'the Kite Lords',
      mood: 'toll',
      level: 1,
      members: ['archer', 'archer', 'soldier'],
      col: '#c8e0f0',
      leader: 'Lady Pell',
      toll: dlg('BANDS.kite_lords.toll'),
      beaten: dlg('BANDS.kite_lords.beaten')
    },
    {
      id: 'cloudcutters',
      map: 'heights',
      name: 'the Cloudcutters',
      mood: 'hostile',
      level: 2,
      members: ['halberdier', 'archer'],
      col: '#8fb8e8',
      bandit: {
        name: 'Granny Squall',
        sex: 'f',
        age: 'old',
        fig: 'old_woman_5',
        elem: 'air',
        robe: 'Teal',
        trim: 'Bone',
        staff: 'Driftwood',
        topper: 'feathers',
        hair: 'White',
        skin: 'Fair',
        eyes: 'Grey'
      },
      leader: 'Granny Squall',
      shout: dlg('BANDS.cloudcutters.shout'),
      beaten: dlg('BANDS.cloudcutters.beaten')
    },
    {
      id: 'bellringers',
      map: 'spirewatch',
      name: 'the Bellringers',
      mood: 'toll',
      level: 1,
      members: ['soldier', 'soldier'],
      col: '#a8b8ff',
      leader: 'Old Tolly',
      toll: dlg('BANDS.bellringers.toll'),
      beaten: dlg('BANDS.bellringers.beaten')
    },
    {
      id: 'stormwrights',
      map: 'spirewatch',
      name: 'the Stormwrights',
      mood: 'hostile',
      level: 2,
      members: ['soldier', 'archer'],
      col: '#7080ff',
      bandit: {
        name: 'Brannoc Ashwell',
        sex: 'm',
        age: 'middle',
        fig: 'mid_man_7',
        elem: 'lightning',
        robe: 'Midnight',
        trim: 'Silver',
        staff: 'Blackthorn',
        topper: 'blade',
        hair: 'Black',
        skin: 'Tan',
        eyes: 'Amber'
      },
      leader: 'Brannoc Ashwell',
      shout: dlg('BANDS.stormwrights.shout'),
      beaten: dlg('BANDS.stormwrights.beaten')
    },
    {
      id: 'inkstained',
      map: 'collegium',
      name: 'the Inkstained',
      mood: 'toll',
      level: 1,
      members: ['archer', 'soldier'],
      col: '#c090ff',
      leader: 'Magister-That-Never-Was',
      toll: dlg('BANDS.inkstained.toll'),
      beaten: dlg('BANDS.inkstained.beaten')
    },
    {
      id: 'last_proctors',
      map: 'collegium',
      name: 'the Last Proctors',
      mood: 'hostile',
      level: 2,
      members: ['halberdier', 'soldier'],
      col: '#a070e0',
      bandit: {
        name: 'Proctor Vell',
        sex: 'm',
        age: 'old',
        fig: 'old_man_5',
        elem: 'arcane',
        robe: 'Black',
        trim: 'Gold',
        staff: 'Ebony',
        topper: 'skull',
        hair: 'Silver',
        skin: 'Pale',
        eyes: 'Blue'
      },
      leader: 'Proctor Vell',
      shout: dlg('BANDS.last_proctors.shout'),
      beaten: dlg('BANDS.last_proctors.beaten')
    },
    {
      id: 'riverrats',
      map: 'drowned_quarter',
      name: 'the Riverrats',
      mood: 'toll',
      level: 1,
      members: ['archer', 'archer'],
      col: '#58a0d0',
      leader: 'Wet Annet',
      toll: dlg('BANDS.riverrats.toll'),
      beaten: dlg('BANDS.riverrats.beaten')
    },
    {
      id: 'undertow_crew',
      map: 'drowned_quarter',
      name: 'the Undertow Crew',
      mood: 'hostile',
      level: 2,
      members: ['soldier', 'halberdier'],
      col: '#3878c0',
      bandit: {
        name: 'Saltjaw Meg',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_8',
        elem: 'water',
        robe: 'Forest',
        trim: 'Copper',
        staff: 'Driftwood',
        topper: 'antlers',
        hair: 'Auburn',
        skin: 'Olive',
        eyes: 'Green'
      },
      leader: 'Saltjaw Meg',
      shout: dlg('BANDS.undertow_crew.shout'),
      beaten: dlg('BANDS.undertow_crew.beaten')
    },
    {
      id: 'rubble_kings',
      map: 'quarry_ward',
      name: 'the Rubble Kings',
      mood: 'toll',
      level: 1,
      members: ['soldier', 'halberdier'],
      col: '#b89060',
      leader: 'King Dunner',
      toll: dlg('BANDS.rubble_kings.toll'),
      beaten: dlg('BANDS.rubble_kings.beaten')
    },
    {
      id: 'deepcut',
      map: 'quarry_ward',
      name: 'the Deepcut',
      mood: 'hostile',
      level: 2,
      members: ['halberdier', 'halberdier', 'soldier'],
      col: '#8a6a40',
      leader: 'Foreman Grall',
      shout: dlg('BANDS.deepcut.shout'),
      beaten: dlg('BANDS.deepcut.beaten')
    },
    {
      id: 'frostbitten',
      map: 'frostmarket',
      name: 'the Frostbitten',
      mood: 'toll',
      level: 1,
      members: ['soldier', 'archer'],
      col: '#b0e0ff',
      leader: 'Nine-Fingers Hollis',
      toll: dlg('BANDS.frostbitten.toll'),
      beaten: dlg('BANDS.frostbitten.beaten')
    },
    {
      id: 'white_ledger',
      map: 'frostmarket',
      name: 'the White Ledger',
      mood: 'hostile',
      level: 2,
      members: ['archer', 'soldier'],
      col: '#e8f4ff',
      bandit: {
        name: 'Ysolde Rime',
        sex: 'f',
        age: 'middle',
        fig: 'mid_woman_7',
        elem: 'ice',
        robe: 'Ash',
        trim: 'Silver',
        staff: 'Silverwood',
        topper: 'feathers',
        hair: 'Blonde',
        skin: 'Pale',
        eyes: 'Grey'
      },
      leader: 'Ysolde Rime',
      shout: dlg('BANDS.white_ledger.shout'),
      beaten: dlg('BANDS.white_ledger.beaten')
    },
    {
      id: 'lantern_guild',
      map: 'gloamside',
      name: 'the Lantern Guild',
      mood: 'toll',
      level: 2,
      members: ['soldier', 'archer', 'halberdier'],
      col: '#e8c060',
      leader: 'Mother Kell',
      toll: dlg('BANDS.lantern_guild.toll'),
      beaten: dlg('BANDS.lantern_guild.beaten')
    },
    {
      id: 'hollow_choir',
      map: 'gloamside',
      name: 'the Hollow Choir',
      mood: 'hostile',
      level: 3,
      members: ['halberdier', 'soldier'],
      col: '#7a4aa0',
      bandit: {
        name: 'Cantor Morrow',
        sex: 'm',
        age: 'middle',
        fig: 'mid_man_8',
        elem: 'dark',
        robe: 'Crimson',
        trim: 'Black',
        staff: 'Bloodwood',
        topper: 'skull',
        hair: 'Silver',
        skin: 'Brown',
        eyes: 'Dark'
      },
      leader: 'Cantor Morrow',
      shout: dlg('BANDS.hollow_choir.shout'),
      beaten: dlg('BANDS.hollow_choir.beaten')
    },
    // the orc crews (the user's idea): one of each tribe, come over the sea for the spill. They keep no district of
    // their own (`roam`): each day they search the next one round Corvanthe (mapOf), outer and inner rings by turns,
    // never two in one place, and the inner ring's are the tougher (levelOf). `speaker`: a drum-speaker leads them, a
    // wizard of a few elements ('speaker_<id>', registered in js/explore.js).
    {
      id: 'short_odds',
      roam: true,
      tall: 1.1,
      name: 'the Short Odds',
      mood: 'hostile',
      level: 1,
      members: ['xg_brawler', 'xg_gladiator', 'xg_berserker'],
      col: '#c0302a',
      leader: "Raxx'mutt'xenn",
      shout: dlg('BANDS.short_odds.shout'),
      beaten: dlg('BANDS.short_odds.beaten')
    },
    {
      id: 'hollin_fund',
      roam: true,
      tall: 1.1,
      name: 'the Hollin Fund',
      mood: 'toll',
      level: 1,
      members: ['orc_urth_axe', 'orc_urth_great', 'orc_urth_fist'],
      col: '#6a9a30',
      leader: "Rann'mupp'xenna",
      toll: dlg('BANDS.hollin_fund.toll'),
      beaten: dlg('BANDS.hollin_fund.beaten')
    },
    {
      id: 'ice_boat',
      roam: true,
      tall: 1.1,
      name: 'the Ice-Boat Crew',
      mood: 'toll',
      level: 1,
      members: ['orc_kold_net', 'orc_kold_axe', 'orc_kold_net'],
      col: '#48a0a8',
      leader: "Urxx'rikk'xakk",
      toll: dlg('BANDS.ice_boat.toll'),
      beaten: dlg('BANDS.ice_boat.beaten')
    },
    {
      id: 'night_shift',
      roam: true,
      tall: 1.1,
      name: 'the Night Shift',
      mood: 'hostile',
      level: 1,
      members: ['orc_nekrovamp_axe', 'orc_nekrovamp_fist'],
      col: '#a89aa8',
      speaker: { tribe: 'nekrovamp', elems: ['dark', 'arcane', 'ice'] },
      leader: "Haxx'rikk'xorn",
      shout: dlg('BANDS.night_shift.shout'),
      beaten: dlg('BANDS.night_shift.beaten')
    },
    {
      id: 'long_herd',
      roam: true,
      tall: 1.1,
      name: 'the Long Herd',
      mood: 'toll',
      level: 1,
      members: ['orc_xanthus_great', 'orc_xanthus_axe', 'orc_xanthus_fist'],
      col: '#c89a30',
      leader: "Urxx'tukk'xutt",
      toll: dlg('BANDS.long_herd.toll'),
      beaten: dlg('BANDS.long_herd.beaten')
    },
    {
      id: 'kept_company',
      roam: true,
      tall: 1.1,
      name: 'the Kept Company',
      mood: 'toll',
      level: 1,
      members: ['orc_nekro_net', 'orc_nekro_fist', 'orc_nekro_great'],
      col: '#d8ccb8',
      leader: "Buxx'mukk'xukk",
      toll: dlg('BANDS.kept_company.toll'),
      beaten: dlg('BANDS.kept_company.beaten')
    },
    {
      id: 'far_lamp',
      roam: true,
      tall: 1.1,
      name: 'the Far Lamp',
      mood: 'hostile',
      level: 1,
      members: ['orc_daimon_net', 'orc_daimon_axe'],
      col: '#9a50d8',
      speaker: { tribe: 'daimon', elems: ['arcane', 'lightning', 'fire'] },
      leader: "Mugg'rurr'xarra",
      shout: dlg('BANDS.far_lamp.shout'),
      beaten: dlg('BANDS.far_lamp.beaten')
    }
  ];
  // a crew's fighting weight, for its fights with Echoes off the duel screen: HP times Attack, levelled
  const LV = [
    { hp: 1, atk: 0 },
    { hp: 1.2, atk: 0 },
    { hp: 1.45, atk: 1 },
    { hp: 1.75, atk: 2 }
  ]; // SURVIVAL_LEVELS in js/game.js
  function weight(fighters, key, level, chars) {
    if (chars && chars[key] && !fighters[key]) return (chars[key].hp || 50) * 9; // a hired wizard: worth a lot
    const f = fighters[key];
    if (!f) return 0;
    const L = LV[level || 0];
    return f.hp * L.hp * ((f.phys && f.phys.atk) || 4) + L.atk * f.hp * L.hp;
  }
  // a crew against an Echo group: the crew's chance to win
  function clashOdds(fighters, chars, band, alive, echoFoes) {
    let a =
      alive.reduce((s, k) => s + weight(fighters, k, band.level), 0) +
      (band.wizard ? weight(fighters, band.wizard, 0, chars) : 0);
    let b = echoFoes.reduce((s, [k, lv]) => s + weight(fighters, k, lv), 0);
    return a / (a + b * 1.15); // Echoes fight in their own ground: a slight edge
  }
  // the lone bandit mages who lead rival crews met in rooms ('rogue_<n>'): the same six figures, other colours
  const ROGUES = [
    {
      name: 'A Renegade Mage',
      sex: 'm',
      age: 'middle',
      fig: 'mid_man_7',
      elem: 'fire',
      robe: 'Russet',
      trim: 'Black',
      staff: 'Oak',
      topper: 'blade',
      hair: 'Brown',
      skin: 'Natural',
      eyes: 'Brown'
    },
    {
      name: 'A Hedge-Witch',
      sex: 'f',
      age: 'old',
      fig: 'old_woman_5',
      elem: 'earth',
      robe: 'Ochre',
      trim: 'Copper',
      staff: 'Oak',
      topper: 'antlers',
      hair: 'Silver',
      skin: 'Tan',
      eyes: 'Hazel'
    },
    {
      name: 'A Renegade Mage',
      sex: 'f',
      age: 'middle',
      fig: 'mid_woman_8',
      elem: 'dark',
      robe: 'Black',
      trim: 'Scarlet',
      staff: 'Ebony',
      topper: 'skull',
      hair: 'Black',
      skin: 'Deep',
      eyes: 'Dark'
    },
    {
      name: 'A Hedge-Wizard',
      sex: 'm',
      age: 'old',
      fig: 'old_man_5',
      elem: 'fire',
      robe: 'Crimson',
      trim: 'Gold',
      staff: 'Mahogany',
      topper: 'feathers',
      hair: 'White',
      skin: 'Fair',
      eyes: 'Blue'
    },
    {
      name: 'A Renegade Mage',
      sex: 'f',
      age: 'middle',
      fig: 'mid_woman_7',
      elem: 'lightning',
      robe: 'Rose',
      trim: 'Silver',
      staff: 'Ash',
      topper: 'blade',
      hair: 'Copper',
      skin: 'Brown',
      eyes: 'Amber'
    },
    {
      name: 'A Renegade Mage',
      sex: 'm',
      age: 'middle',
      fig: 'mid_man_8',
      elem: 'ice',
      robe: 'Teal',
      trim: 'Bone',
      staff: 'Silverwood',
      topper: 'antlers',
      hair: 'Silver',
      skin: 'Olive',
      eyes: 'Grey'
    }
  ];
  // where a crew is today, and how strong. The orc crews move on a district a day: outer ring, the inner district
  // behind it, the next sector's outer ring, and so on round the Wound
  const ROAM = [
    'cindergate',
    'crucible',
    'heights',
    'drift',
    'spirewatch',
    'conductory',
    'collegium',
    'old_schools',
    'drowned_quarter',
    'sunken_harbour',
    'quarry_ward',
    'deep_cut',
    'frostmarket',
    'winter_fair',
    'gloamside',
    'necropolis'
  ];
  const ROAMERS = BANDS.filter(b => b.roam);
  function mapOf(b, day) {
    if (!b.roam) return b.map;
    const i = ROAMERS.indexOf(b);
    return ROAM[(i * 2 + (i % 2) + day) % ROAM.length]; // 0, 3, 4, 7, 8, 11, 12: some in each ring every day
  }
  const levelOf = (b, map) => (b.roam ? 1 + (ROAM.indexOf(map) % 2) : b.level);
  const api = { BANDS, BAND_RULES, ROAM, mapOf, levelOf, ROGUES, clashOdds, weight };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ExploreBands = api;
})(typeof window !== 'undefined' ? window : globalThis);
