// ═══════════════════════════════════════════════════════════════════════
// GALEWOOD AND BRIAR: Sylvara's quest (docs/companion-quests-design.md). Played in the walkable Moriquende
// (js/wood_map.js, js/explore_wood.js) once your year in song is kept, and in two maps west of it:
// `wood:camp` (the felling camp) and `wood:heart` (Ysbail's grove), tools/mapgen/galewood.js.
//   Act I   Olwen asks for Sylvara (once she has Oakhide). Three signs, found on foot; the goblin warren that's
//           feeding the fellers (buy it or fight it); a hungry Varg pack, if your year left one (optional).
//   Act II  the camp (once she has Vine Whip): fight it, talk Grunna Barkcleaver out of it, or send the timber
//           down the river by night. However it goes, the briar comes up through the stumps that night.
//   Act III Olwen says who Ysbail was; the Briar is loose (js/explore_briar.js). Ask for help in Elfhome, and
//           with the outer rings go through the camp to its heart. Beaten, she's yours to free, burn or bind.
// State: quests.sylvara = { started, stage (STAGE), camp: hex, west: [signs], signs: {}, goblins, varg, settled,
//   grunna, rally: {}, ending, thanked, licence, briar (js/briar.js) }. Words: dialogue/sylvara.md.
// Hooked into ExploreFolk (knows / talk / absent / inspect), Elfhome's and Gilden's talk, the Seers' and the
// alpha's (js/explore_wood.js), and js/explore/: buildMap / hexOpts, onMap, allyChoices, trial.
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const dlg = Dialogue.book('sylvara');
  const T = 64;
  const STAGE = { none: 0, signs: 1, goblins: 2, camp: 3, turn: 4, after: 5, rally: 6, fallen: 7, ended: 8 };
  const BUY = Money.s(15), // Old Skrit's price for a name, and with Thessaly reading her contract
    BUY_THESS = Money.s(5),
    VENISON = Money.s(10),
    WAGES = Money.c(4), // what Quarrender would have paid Grunna's band
    ADVANCE = Money.c(3); // Quarrender's, on the Deadfall Licence
  const XP = { act1: 60, act2: 90, act3: 150 };
  const PH = () => window.Placeholders || null;
  const B = () => window.ExploreBriar;
  const q = api => {
    const s = api.quest('sylvara');
    if (s.stage == null) s.stage = 0;
    s.signs = s.signs || {};
    s.rally = s.rally || {};
    return s;
  };
  const canonOf = api => (api.quest('forest') || {}).canon || null;
  const withHer = api => api.withYou('sylvara');
  const outer = api => api.compKnows('sylvara', 'rings');
  const hexOf = api => String(api.mapId()).slice(5);
  const isWood = api => /^wood:/.test(String(api.mapId()));

  // ── where things are, from the year you kept ──
  // the way home from a hex, as a list of hexes
  function pathHome(canon, k) {
    const way = Briar.wayHome(canon),
      out = [k];
    while (k !== '0,0' && way[k] && out.length < 40) out.push((k = Briar.across(k, way[k])));
    return out;
  }
  function places(canon) {
    const way = Briar.wayHome(canon),
      rim = Briar.rim(canon),
      mid = (rim.length - 1) / 2;
    // the camp lies west of the hex nearest the middle of the western rim that you can walk to
    const camp = rim
      .filter(k => way[k])
      .sort((a, b) => Math.abs(rim.indexOf(a) - mid) - Math.abs(rim.indexOf(b) - mid))[0];
    const line = pathHome(canon, camp).slice(1, -1);
    const open = k => k && k !== '0,0' && way[k];
    const far = (a, b) => {
      const [x, y] = a.split(',').map(Number),
        [u, v] = b.split(',').map(Number);
      return (Math.abs(x - u) + Math.abs(y - v) + Math.abs(x + y - u - v)) / 2;
    };
    const near = list =>
      (list || [])
        .map(x => x.k || x)
        .filter(open)
        .sort((a, b) => far(a, camp) - far(b, camp));
    const snare = near(canon.herds).find(k => k !== camp) || line[2] || line[1] || camp;
    const seer = near(Object.keys(canon.posts || {}))[0] || null;
    const stump = [line[line.length >> 1], ...line].find(k => k && k !== seer && k !== snare) || camp; // they cut their way across: halfway there
    const skrit = near(canon.warrens)[0] || snare;
    return { camp, stump, snare, seer, skrit, varg: near(canon.varg)[0] || null };
  }

  // ── the two maps of its own, and the camp hex's way west (js/explore/map/enter_map.js runtimeMap 'wood') ──
  const special = k => k === 'camp' || k === 'heart';
  async function buildMap(api, k, getMap) {
    const s = q(api),
      over = s.stage > STAGE.turn || !!s.overrun,
      id = k === 'heart' ? 'briar_heart' : over ? 'galewood_camp_briar' : 'galewood_camp';
    const M = await getMap(id),
      W = M.cols * T;
    const m = { ...M, id: 'wood:' + k, hex: k, blocks: M.blocks.slice(), exits: [], npcs: [], echoes: [] };
    const y = k === 'heart' ? 21 : 20;
    m.exits.push({
      x: W - 40,
      y: (y - 0.5) * T,
      w: 40,
      h: 3 * T,
      label: k === 'heart' ? 'East: the felling camp' : 'East: the Moriquende',
      to: k === 'heart' ? { map: 'wood:camp', spawn: 'w' } : { map: 'wood:' + s.camp, spawn: 'w' }
    });
    if (k === 'camp') {
      const shut = s.stage < STAGE.rally;
      if (shut) m.blocks.push({ x: 0, y: 17 * T, w: 1.2 * T, h: 6 * T });
      else
        m.exits.push({
          x: 0,
          y: 18.5 * T,
          w: 40,
          h: 3 * T,
          label: 'West: the Wildwood',
          to: outer(api) || s.stage > STAGE.rally ? { map: 'wood:heart', spawn: 'start' } : 'shut'
        });
    }
    return m;
  }
  // what the quest changes on a hex of the wood: the way west from the camp's, and bands that let you be
  function hexOpts(api, k) {
    const s = api.quest('sylvara');
    if (!s || !s.started) return null;
    const calm = [];
    if (s.goblins === 'friend') calm.push('goblins');
    return {
      west:
        k === s.camp && s.stage >= STAGE.camp
          ? { label: 'West: the felling camp', to: { map: 'wood:camp', spawn: 'start' } }
          : null,
      calm
    };
  }
  const shutWhy = api => (isWood(api) && special(hexOf(api)) ? dlg('hers.rally-not-yet') : null);

  // ── its people ──
  const PEOPLE = {
    syl_grunna: { name: 'Grunna Barkcleaver', key: 'orc_warboss', scale: 1.2 },
    syl_gusk: { name: 'Pellinor Gusk', file: 'sprites/gilden/gd_sky.png', scale: 0.62 },
    syl_feller1: { name: 'A feller', key: 'orc', scale: 1.05 },
    syl_feller2: { name: 'A feller', key: 'orc_bigun', scale: 1.12 },
    syl_goblin: { name: 'A goblin', key: 'goblin', scale: 0.7 },
    syl_skrit: { name: 'Old Skrit', key: 'goblin', scale: 0.7 },
    syl_varg: { name: 'Hrothna Greyjaw', key: 'varg_alpha', scale: 1.15 },
    syl_ysbail: { name: 'Ysbail', char: 'ysbail' }
  };
  const OWN_ART = ['syl_grunna', 'syl_gusk', 'syl_skrit', 'syl_ysbail'];
  const knows = role => !!PEOPLE[role];
  const real = role => (OWN_ART.includes(role) && PH() ? PH().real(role) : null);
  const title = n => PEOPLE[n.role].name;
  function sprite(n, api) {
    const P = PEOPLE[n.role];
    if (real(n.role)) return real(n.role);
    if (P.char) return (api.chars[P.char] || {}).sprite || null;
    return P.file || 'sprites/forest/' + P.key + '.png';
  }
  function face(n, api) {
    const P = PEOPLE[n.role];
    if (real(n.role)) return PH().realFace(n.role);
    if (P.char) return (api.chars[P.char] || {}).face || null;
    return 'portraits/small/' + (P.key || 'gd_sky') + '.jpg';
  }
  const placeholder = n => OWN_ART.includes(n.role) && !real(n.role);
  // before a map of hers is drawn: is their own art in yet, and Ysbail painted where she'll be
  async function prep(api) {
    const s = api.quest('sylvara');
    if (!s.started) return;
    if (PH()) await PH().probe(OWN_ART);
    if (s.stage >= STAGE.rally) await B().queen(api);
  }
  function absent(n, api) {
    const s = q(api),
      home = api.mapId() === 'elfhome',
      rally = s.stage === STAGE.rally || s.stage === STAGE.fallen || s.stage === STAGE.ended;
    switch (n.role) {
      case 'syl_grunna':
        return home
          ? !rally || s.grunna !== 'friend' || (s.ending === 'burnt' && s.thanked && s.farewell)
          : s.stage !== STAGE.camp && s.stage !== STAGE.turn;
      case 'syl_skrit':
        return home
          ? !rally || s.goblins !== 'friend' || s.stage === STAGE.ended
          : s.stage < STAGE.signs || s.goblins === 'beaten' || s.stage > STAGE.turn;
      case 'syl_varg':
        return !rally || s.stage === STAGE.ended;
      case 'syl_ysbail':
        return home ? s.ending !== 'unbinding' : s.stage > STAGE.fallen;
      default:
        return s.stage !== STAGE.camp && s.stage !== STAGE.turn;
    }
  }

  // ── small helpers ──
  const say = (api, who, text, ch) => {
    api.dialog(who, text, ch || []);
  };
  const paras = (...x) => x.filter(Boolean).join('\n\n');
  // once nothing is in front of the map any more (a fight's end screen, a dialog), and still on this map
  function calmly(api, fn) {
    const id = api.mapId(),
      t0 = Date.now();
    let n = 0;
    const tick = () => {
      if (api.mapId() !== id || Date.now() - t0 > 180000) return;
      n = api.calm() ? n + 1 : 0;
      if (n >= 3) return fn();
      setTimeout(tick, 150);
    };
    setTimeout(tick, 150);
  }
  const scene = (api, steps) =>
    window.ExploreCutscene ? ExploreCutscene.play(api, steps) : Promise.resolve(false);
  const placeName = (api, k) => WoodMap.fullName(canonOf(api), k);

  // ── Olwen, Calybride and Gwilherm in Elfhome (js/explore_elfhome.js asks here first): true if it took the talk ──
  const canBegin = api => {
    const s = q(api);
    return !s.started && !!canonOf(api) && withHer(api) && api.compKnows('sylvara', 'skin');
  };
  function elfhome(n, api, base) {
    const s = q(api),
      name = 'Olwen Derwen';
    const other = { label: dlg('olwen.other'), fn: base };
    if (n.role === 'elf_elder') {
      if (canBegin(api)) {
        say(api, name, dlg('olwen.begin'), [
          { label: dlg('olwen.begin-go'), fn: () => begin(api) },
          { label: dlg('olwen.begin-later') },
          other
        ]);
        return true;
      }
      if (s.stage === STAGE.after) {
        if (!withHer(api)) {
          say(api, name, dlg('olwen.where-is-she'), [other]);
          return true;
        }
        say(api, name, paras(dlg('olwen.who'), dlg('olwen.who-sylvara')), [
          {
            label: dlg('olwen.who-go'),
            fn: () => {
              s.stage = STAGE.rally;
              api.forgetMaps('wood');
              api.toast(dlg('olwen.rally'));
              api.save();
              onMap(api);
            }
          }
        ]);
        return true;
      }
      if (s.stage === STAGE.rally) {
        say(api, name, dlg('olwen.rally-again'), [other, { label: dlg('olwen.goodbye') }]);
        return true;
      }
      if (s.stage === STAGE.ended && !s.thanked) {
        thanks(api);
        return true;
      }
      return false;
    }
    if (n.role === 'elf_seer' && s.stage === STAGE.signs && !s.signs.seer && !s.where.seer) {
      say(api, 'Calybride', dlg('calybride.hello'), [
        { label: dlg('calybride.ask'), fn: () => lights(api, 'Calybride') },
        { label: dlg('olwen.other'), fn: base }
      ]);
      return true;
    }
    if (n.role === 'elf_talon' && s.stage === STAGE.rally && !s.rally.talons) {
      say(api, 'Gwilherm Hebog', dlg('gwilherm.hello'), [
        {
          label: dlg('gwilherm.ask'),
          fn: () => {
            s.rally.talons = 1;
            api.save();
            say(api, 'Gwilherm Hebog', dlg('gwilherm.rallied'));
          }
        },
        { label: dlg('olwen.other'), fn: base }
      ]);
      return true;
    }
    return false;
  }
  function begin(api) {
    const s = q(api),
      f = api.quest('forest');
    s.where = places(canonOf(api));
    s.camp = s.where.camp;
    s.started = true;
    s.stage = STAGE.signs;
    f.canonOffer = null; // the wood stays as it is from here
    api.forgetMaps('wood');
    api.toast(dlg('olwen.begun'));
    api.save();
  }

  // ── Act I: the signs ──
  const nSigns = s => ['stump', 'snare', 'seer'].filter(k => s.signs[k]).length;
  function found(api, id) {
    const s = q(api);
    if (s.signs[id]) return;
    s.signs[id] = 1;
    const n = nSigns(s);
    api.toast(dlg('signs.found', { n }));
    if (n === 3) {
      s.stage = STAGE.goblins;
      api.toast(dlg('signs.all'));
    }
    api.save();
  }
  const lights = (api, who) => {
    say(api, who, paras(dlg('signs.lights'), withHer(api) && dlg('signs.lights-sylvara')));
    found(api, 'seer');
  };
  // a Seer's or a Talon's extra choice, at any post (js/explore_wood.js)
  function seerChoices(n, api) {
    const s = q(api);
    return s.stage === STAGE.signs && !s.signs.seer
      ? [{ label: dlg('signs.ask-lights'), fn: () => lights(api, n.name || 'A Seer') }]
      : [];
  }
  const SIGN = {
    stump: () => [dlg('signs.stump-title'), dlg('signs.stump'), dlg('signs.stump-sylvara')],
    snare: () => [dlg('signs.snare-title'), dlg('signs.snare'), dlg('signs.snare-sylvara')]
  };
  function inspect(o, api) {
    const id = String(o.lore || '').replace('dq:syl_', '');
    if (o.lore === 'slide' && hexOf(api) === 'camp') {
      const s = q(api);
      if (s.stage !== STAGE.camp || !withHer(api)) return false;
      say(api, dlg('night.slide-title'), paras(dlg('night.slide'), dlg('night.slide-sylvara')), [
        { label: dlg('night.wait'), fn: () => night(api) },
        { label: dlg('night.leave') }
      ]);
      return true;
    }
    if (!/^dq:syl_/.test(o.lore || '') || !SIGN[id]) return false;
    const [name, text, hers] = SIGN[id]();
    say(api, name, paras(text, withHer(api) && hers));
    found(api, id);
    return true;
  }

  // ── Act I: Old Skrit's warren ──
  function west(api, how) {
    const s = q(api);
    s.goblins = how;
    if (s.stage < STAGE.camp) s.stage = STAGE.camp;
    api.forgetMaps('wood');
    api.compXp(XP.act1);
    api.toast(dlg('skrit.west', { where: placeName(api, s.camp) }));
    api.save();
  }
  function skritTalk(n, api) {
    const s = q(api),
      who = title(n);
    if (api.mapId() === 'elfhome') {
      const there = [
        s.stage === STAGE.rally &&
          !s.rally.goblins && {
            label: dlg('skrit.rally'),
            fn: () => {
              s.rally.goblins = 1;
              api.save();
              say(api, who, dlg('skrit.rallied'));
            }
          },
        s.stage === STAGE.rally && {
          label: dlg('skrit.tunnel'),
          fn: () => api.fadeThrough(() => api.go('wood:camp', 'w'))
        },
        { label: dlg('skrit.goodbye') }
      ].filter(Boolean);
      return say(api, who, dlg('skrit.elfhome'), there);
    }
    if (s.goblins === 'friend') return say(api, who, dlg('skrit.after'));
    const thess = api.withYou('thessaly'),
      cost = thess && s.read ? BUY_THESS : BUY;
    const pay = {
      label: dlg('skrit.buy', { cost: Money.short(cost) }),
      disabled: api.purse() < cost,
      fn: () => {
        api.addMoney(-cost);
        say(api, who, dlg('skrit.bought'));
        west(api, 'friend');
      }
    };
    say(
      api,
      who,
      dlg('skrit.hello'),
      [
        pay,
        thess &&
          !s.read && {
            label: dlg('skrit.thessaly'),
            fn: () => {
              s.read = 1;
              say(api, 'Thessaly', dlg('skrit.thessaly-reads'), [
                {
                  label: dlg('skrit.buy', { cost: Money.short(BUY_THESS) }),
                  disabled: api.purse() < BUY_THESS,
                  fn: () => {
                    api.addMoney(-BUY_THESS);
                    say(api, who, dlg('skrit.bought'));
                    west(api, 'friend');
                  }
                },
                { label: dlg('skrit.leave') }
              ]);
            }
          },
        { label: dlg('skrit.fight'), fn: () => warren(api) },
        { label: dlg('skrit.leave') }
      ].filter(Boolean)
    );
  }
  function warren(api) {
    api.battle({
      title: dlg('skrit.fight-title'),
      from: 'syl_skrit',
      foes: [
        { key: 'goblin', level: 2, name: 'Old Skrit' },
        { key: 'goblin', level: 1 },
        { key: 'goblin', level: 1 },
        { key: 'goblin', level: 0 },
        { key: 'goblin', level: 0 }
      ],
      text: { winTitle: dlg('skrit.fight-title'), win: dlg('skrit.fight-win') },
      onWin: () => {
        west(api, 'beaten');
        calmly(api, () => say(api, 'Old Skrit', dlg('skrit.beaten')));
      },
      onLose: () => api.toast(dlg('skrit.fight-lose'))
    });
  }

  // ── Act I: Hrothna's pack ──
  function alphaChoices(n, api) {
    const s = q(api);
    if (s.stage < STAGE.signs || s.stage > STAGE.camp || s.varg === 'fed' || n.fled) return null;
    return [{ label: dlg('varg.ask'), fn: () => hungry(api) }];
  }
  function hungry(api) {
    say(api, 'Hrothna Greyjaw', dlg('varg.hungry'), [
      { label: dlg('varg.hunt'), fn: () => hunt(api) },
      { label: dlg('varg.not-now') }
    ]);
  }
  function hunt(api) {
    const s = q(api);
    api.battle({
      title: dlg('varg.hunt-title'),
      allies: [
        { key: 'varg_alpha', level: 0, name: 'Hrothna Greyjaw' },
        { key: 'varg', level: 0 }
      ],
      foes: [
        { key: 'tusk_boar', level: 2 },
        { key: 'tusk_boar', level: 1 },
        { key: 'tusk_boar', level: 1 },
        { key: 'tusk_boar', level: 0 }
      ],
      text: { winTitle: dlg('varg.hunt-title'), win: dlg('varg.hunt-win') },
      onWin: () => {
        s.varg = 'fed';
        api.compXp(40);
        api.save();
        calmly(api, () => say(api, 'Hrothna Greyjaw', dlg('varg.fed')));
      },
      onLose: () => api.toast(dlg('varg.hunt-lose'))
    });
  }
  function vargTalk(n, api) {
    const s = q(api),
      who = title(n);
    if (s.varg !== 'fed')
      return say(api, who, dlg('varg.elfhome-hungry'), [
        {
          label: dlg('varg.feed', { cost: Money.short(VENISON) }),
          disabled: api.purse() < VENISON,
          fn: () => {
            api.addMoney(-VENISON);
            s.varg = 'fed';
            api.save();
            vargTalk(n, api);
          }
        },
        { label: dlg('varg.not-now') }
      ]);
    if (s.rally.varg) return say(api, who, dlg('varg.fed'));
    say(api, who, dlg('varg.elfhome'), [
      {
        label: dlg('varg.rally'),
        fn: () => {
          s.rally.varg = 1;
          api.save();
          say(api, who, dlg('varg.rallied'));
        }
      },
      { label: dlg('varg.not-now') }
    ]);
  }

  // ── Act II: the camp ──
  const ready2 = api => withHer(api) && api.compKnows('sylvara', 'vinewhip');
  function guskTalk(n, api) {
    const s = q(api),
      who = title(n);
    if (s.stage !== STAGE.camp || (s.papers && s.met)) return say(api, who, dlg('gusk.after'));
    say(
      api,
      who,
      dlg('gusk.hello'),
      [
        !s.papers && {
          label: dlg('gusk.licence'),
          fn: () => {
            s.papers = 1;
            api.save();
            say(api, who, dlg('gusk.licence-shown'));
          }
        },
        !s.met &&
          withHer(api) && {
            label: dlg('gusk.warden'),
            fn: () => {
              s.met = 1;
              api.save();
              say(api, who, dlg('gusk.warden-met'));
            }
          },
        { label: dlg('gusk.leave') }
      ].filter(Boolean)
    );
  }
  function grunnaTalk(n, api) {
    const s = q(api),
      who = title(n);
    if (api.mapId() === 'elfhome') return grunnaHome(n, api);
    if (s.stage !== STAGE.camp) return turn(api);
    if (!withHer(api)) return say(api, who, dlg('camp.no-warden'));
    if (!ready2(api)) return say(api, who, paras(dlg('grunna.hello'), dlg('hers.camp-not-yet')));
    say(
      api,
      who,
      paras(dlg('grunna.hello'), dlg('grunna.why')),
      [
        s.papers && {
          label: dlg('grunna.papers'),
          fn: () => settled(api, 'papers', dlg('grunna.papers-shown'))
        },
        {
          label: dlg('grunna.pay', { cost: Money.short(WAGES) }),
          disabled: api.purse() < WAGES,
          fn: () => {
            api.addMoney(-WAGES);
            settled(api, 'paid', dlg('grunna.paid'));
          }
        },
        { label: dlg('grunna.fight'), fn: () => campFight(api) },
        { label: dlg('grunna.leave') }
      ].filter(Boolean)
    );
  }
  const crewFoes = () => [
    { key: 'orc_warboss', level: 0, name: 'Grunna Barkcleaver', noCopy: true },
    { key: 'orc_bigun', level: 0 },
    { key: 'orc', level: 0 },
    { key: 'goblin', level: 0 }
  ];
  function campFight(api) {
    api.battle({
      title: dlg('grunna.fight-title'),
      from: 'syl_grunna',
      foes: crewFoes(),
      text: { winTitle: dlg('grunna.fight-title'), win: dlg('grunna.fight-win') },
      onWin: () => settled(api, 'fight'),
      onLose: () => api.toast(dlg('grunna.fight-lose'))
    });
  }
  // by night: two choices, both to get right, or it's a fight
  function night(api) {
    if (api.tired()) api.toast(dlg('night.tired'));
    const who = dlg('night.slide-title');
    const caught = text =>
      say(api, 'Grunna Barkcleaver', paras(text, dlg('night.caught')), [
        { label: dlg('grunna.fight'), fn: () => campFight(api) }
      ]);
    const second = text =>
      say(api, who, paras(text, dlg('night.second')), [
        { label: dlg('night.second-low'), fn: () => caught(dlg('night.second-bad')) },
        {
          label: dlg('night.second-high'),
          fn: () => settled(api, 'night', paras(dlg('night.second-good'), dlg('night.done')))
        }
      ]);
    api
      .fadeThrough(() => api.setClock(23 * 60 + 10))
      .then(() =>
        say(api, who, dlg('night.first'), [
          { label: dlg('night.first-tents'), fn: () => caught(dlg('night.first-bad')) },
          { label: dlg('night.first-river'), fn: () => second(dlg('night.first-good')) }
        ])
      );
  }
  function settled(api, how, text) {
    const s = q(api);
    s.settled = how;
    s.stage = STAGE.turn;
    api.compXp(XP.act2);
    if (how !== 'fight') api.regardBy('sylvara', 1);
    api.save();
    if (text)
      say(api, 'Grunna Barkcleaver', paras(text, dlg('turn.sap')), [
        { label: dlg('turn.sap-on'), fn: () => turn(api) }
      ]);
    else turn(api);
  }

  // ── the turn: it comes up through the stumps ──
  let turning = false;
  function turn(api) {
    if (turning) return;
    turning = true;
    calmly(api, async () => {
      try {
        const s = q(api);
        if (s.stage !== STAGE.turn || hexOf(api) !== 'camp') return;
        if (!s.overrun) {
          if (!api.night()) await api.fadeThrough(() => api.setClock(23 * 60 + 40));
          await scene(api, overrun(api));
          s.overrun = 1;
          api.forgetMaps('wood');
          api.save();
          await api.go('wood:camp', [19 * T, 20.7 * T]);
          await new Promise(r => setTimeout(r, 400));
        }
        say(api, dlg('turn.card'), dlg('turn.choice'), [
          { label: dlg('turn.them'), fn: () => briarNight(api, true) },
          { label: dlg('turn.path'), fn: () => briarNight(api, false) }
        ]);
      } finally {
        turning = false;
      }
    });
    setTimeout(() => (turning = false), 185000);
  }
  function overrun(api) {
    const near = (x, y) => api.findObj(/^galestump$/, x * T, y * T) || { x: x * T, y: y * T };
    const a = near(8, 19),
      more = [near(12, 16), near(16, 24), near(21, 15), near(24, 27), near(30, 25), near(33, 17)];
    const open = p => [
      ['fx', 'dust', { x: p.x, y: p.y, dur: 1.6, col: '#5a3a40' }],
      ['fx', 'burst', { x: p.x, y: p.y - 24, n: 34, col: '#a04a58', speed: 230 }],
      ['fx', 'ring', { x: p.x, y: p.y - 10, r: 120, col: '#a04a58' }],
      ['actor', 'b' + p.x, { x: p.x, y: p.y + 14, h: 0.1, alpha: 0, draw: canes, born: api.elapsed() }],
      ['afade', 'b' + p.x, 1, 0.5, true]
    ];
    return [
      ['bars', true],
      ['dim', 0.6, 1],
      ['title', dlg('turn.card'), '', 2.6],
      ['cam', a.x + 60, a.y - 30, 1.7, 2.4],
      ['fx', 'glow', { x: a.x, y: a.y - 24, r: 70, col: '#ff5a7a', dur: 9 }],
      ['say', '', dlg('turn.cut-1')],
      ['shake', 7],
      ...open(a),
      ['cam', 20 * T, 19.5 * T, 1, 1.8, true],
      ...more.flatMap((p, i) => [['wait', i ? 0.24 : 0.7], ...open(p), ['shake', 5]]),
      ['say', '', dlg('turn.cut-2')],
      ['camHero', 1.5, 1.4],
      ['say', 'Sylvara', dlg('turn.cut-3')],
      ['bars', false]
    ];
  }
  // a clump of canes standing up, drawn: the cutscene's own (the map's pieces come with the overrun camp)
  function canes(c, t, a) {
    const k = a.alpha == null ? 1 : a.alpha;
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const lean = (i - 4) * 0.19 + Math.sin(t / 500 + i) * 0.03,
        h = (70 + ((i * 37) % 40)) * k,
        x0 = a.x + (i - 4) * 9;
      c.strokeStyle = i % 2 ? '#3a1826' : '#5a2436';
      c.lineWidth = 7 - (i % 3);
      c.beginPath();
      c.moveTo(x0, a.y);
      c.quadraticCurveTo(x0 + lean * h * 0.2, a.y - h * 0.8, x0 + lean * h * 1.3, a.y - h);
      c.stroke();
      c.strokeStyle = '#c8a890';
      c.lineWidth = 2;
      for (const f of [0.35, 0.6, 0.85]) {
        const x = x0 + lean * h * f * f * 1.2,
          y = a.y - h * f;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + (i % 2 ? 9 : -9), y - 7);
        c.stroke();
      }
    }
  }
  function briarNight(api, them) {
    const s = q(api);
    if (them) {
      s.grunna = 'friend'; // you came for her people first
      api.approve('mercy');
    } else s.grunna = 'gone';
    api.save();
    const after = () => {
      s.stage = STAGE.after;
      B().begin(api, s.camp);
      api.toast(dlg('turn.loose'));
      api.save();
    };
    say(api, dlg('turn.fight-title'), them ? dlg('turn.them-go') : dlg('turn.path-go'), [
      {
        label: dlg('turn.stand'),
        fn: () =>
          api.battle({
            title: dlg('turn.fight-title'),
            side: 'w',
            allies: them
              ? [
                  { key: 'orc_warboss', level: 0, name: 'Grunna Barkcleaver' },
                  { key: 'orc', level: 0 }
                ]
              : [],
            foes: (them
              ? [
                  ['briar_hulk', 0],
                  ['briar_hulk', 0],
                  ['thornling', 1],
                  ['thornling', 0],
                  ['thornling', 0],
                  ['thornling', 0]
                ]
              : [
                  ['briar_hulk', 0],
                  ['thornling', 0],
                  ['thornling', 0]
                ]
            ).map(([key, level]) => ({ key, level })),
            text: { winTitle: dlg('turn.fight-title'), win: dlg('turn.fight-win') },
            onWin: after,
            // it can't be held: win or lose, the camp is gone and you're out of it
            onLose: () => {
              after();
              api.toast(dlg('turn.fight-lose'));
              calmly(api, () => api.go('wood:' + s.camp, 'w'));
            }
          })
      }
    ]);
  }
  function grunnaHome(n, api) {
    const s = q(api),
      who = title(n);
    if (s.stage === STAGE.ended) {
      if (s.ending === 'burnt') s.farewell = 1;
      return say(api, who, s.ending === 'burnt' ? dlg('grunna.done-burnt') : dlg('grunna.done'));
    }
    say(
      api,
      who,
      dlg('grunna.elfhome'),
      [
        !s.rally.grunna &&
          s.stage === STAGE.rally && {
            label: dlg('grunna.rally'),
            fn: () => {
              s.rally.grunna = 1;
              api.save();
              say(api, who, dlg('grunna.rallied'));
            }
          },
        { label: dlg('grunna.rest') }
      ].filter(Boolean)
    );
  }

  // ── Act III: the heart ──
  // who comes with you, by whom you've asked
  const RALLY = {
    varg: [
      { key: 'varg_alpha', level: 1, name: 'Hrothna Greyjaw' },
      { key: 'varg', level: 0 }
    ],
    grunna: [
      { key: 'orc_warboss', level: 0, name: 'Grunna Barkcleaver' },
      { key: 'orc', level: 0 }
    ],
    goblins: [
      { key: 'goblin', level: 1 },
      { key: 'goblin', level: 1 }
    ],
    talons: [{ key: 'elf_talon', level: 1, name: 'Derrien' }]
  };
  const rallied = s => Object.keys(RALLY).filter(k => s.rally[k]);
  const heartAllies = s => rallied(s).flatMap(k => RALLY[k].map(u => ({ ...u })));
  const names = s => {
    const N = {
      varg: "Hrothna's Varg",
      grunna: "Grunna's axes",
      goblins: 'two keen goblins',
      talons: 'a Talon'
    };
    return rallied(s)
      .map(k => N[k])
      .join(', ');
  };
  function ysbailTalk(n, api) {
    const s = q(api),
      who = 'Ysbail';
    if (api.mapId() === 'elfhome') {
      const L = dlg.list('endings.old');
      s.old = ((s.old == null ? -1 : s.old) + 1) % L.length;
      return say(api, who, L[s.old]);
    }
    if (!withHer(api)) return say(api, who, dlg('ysbail.no-warden'));
    if (s.stage === STAGE.fallen) return fallen(api);
    const go = () =>
      say(api, who, paras(dlg('ysbail.hello'), dlg('ysbail.hello-2'), dlg('ysbail.hello-3')), [
        { label: dlg('ysbail.fight'), fn: () => heartFight(api) },
        { label: dlg('ysbail.not-yet'), fn: () => say(api, who, dlg('ysbail.not-yet-said')) }
      ]);
    if (s.spoke)
      return say(api, who, dlg('ysbail.again'), [
        { label: dlg('ysbail.fight'), fn: () => heartFight(api) },
        { label: dlg('ysbail.not-yet') }
      ]);
    s.spoke = 1;
    go();
  }
  async function heartFight(api) {
    const s = q(api);
    await B().queen(api);
    api.battle({
      title: dlg('ysbail.fight-title'),
      from: 'syl_ysbail',
      allies: heartAllies(s),
      foes: court(s),
      text: { winTitle: dlg('ysbail.fight-title'), win: dlg('ysbail.fight-win') },
      onWin: () => {
        s.stage = STAGE.fallen;
        api.compXp(XP.act3);
        api.save();
        calmly(api, () => fallen(api));
      },
      onLose: () => {
        api.toast(dlg('ysbail.fight-lose'));
        calmly(api, () => api.go('wood:camp', 'w'));
      }
    });
  }
  // her court grows with yours, a little slower: friends are worth having
  function court(s) {
    const n = rallied(s).length;
    return B()
      .COURT.slice(0, n > 1 ? 4 : 3)
      .map(f => ({ ...f }))
      .concat(
        [
          { key: 'thornling', level: 1 },
          { key: 'briar_hulk', level: 0 },
          { key: 'thornling', level: 1 }
        ].slice(0, Math.max(0, n - 1))
      );
  }
  function fallen(api) {
    const s = q(api),
      tribe = s.rally.varg || s.rally.grunna || s.rally.goblins;
    say(api, 'Ysbail', dlg('ysbail.fallen'), [
      { label: dlg('ysbail.unbind'), fn: () => ritual(api, 0) },
      { label: dlg('ysbail.burn'), fn: () => ending(api, 'burnt') },
      {
        label: tribe ? dlg('ysbail.bind') : dlg('ysbail.bind-no'),
        disabled: !tribe,
        fn: () => ending(api, 'bound')
      },
      { label: dlg('ysbail.think') }
    ]);
  }
  // cutting her free: a dispel, a ward, a dispel, each till it lands
  function ritual(api, i, missed) {
    const text = [dlg('ysbail.ritual-1'), dlg('ysbail.ritual-2'), dlg('ysbail.ritual-3')][i];
    say(api, 'Sylvara', missed ? dlg('ysbail.ritual-miss') : text, [
      {
        label: dlg('ysbail.ritual-cast'),
        fn: async () => {
          if (api.tired()) return api.toast(dlg('ysbail.ritual-tired'));
          const ok = await api.practise({
            cat: i === 1 ? 'protect' : 'dispel',
            elem: (api.homeElem && api.homeElem()) || 'arcane',
            tier: 2
          });
          if (hexOf(api) !== 'heart') return;
          if (!ok) {
            api.hurt(5);
            return ritual(api, i, true);
          }
          if (i < 2) return ritual(api, i + 1);
          ending(api, 'unbinding');
        }
      },
      { label: dlg('ysbail.ritual-stop'), fn: () => fallen(api) }
    ]);
  }

  // ── the endings ──
  function endScene(api, how) {
    const x = 20.4 * T,
      y = 18.6 * T,
      ys = (api.chars.ysbail || {}).sprite,
      sy = (api.chars.sylvara || {}).sprite,
      // the two of them, close to, and a fire that catches at a spot
      her = [
        ['actor', 'ysbail', { x, y, h: 64, src: ys, face: 1, alpha: 1 }],
        ['actor', 'sylvara', { x: x + 74, y: y + 8, h: 64, src: sy, face: -1, alpha: 1 }]
      ],
      fire = (fx, fy, w) => [
        ['fx', 'glow', { x: fx, y: fy - 30, r: w * 3, col: '#ff7a2a', dur: 9, pulse: 9, a: 0.9 }],
        ['fx', 'embers', { x: fx, y: fy, w, dur: 9, rate: 110, up: 230, col: '#ff8a30' }],
        ['fx', 'burst', { x: fx, y: fy - 20, n: 26, col: '#ffb050', speed: 190, up: 90 }]
      ],
      open = (card, col) => [
        ['bars', true],
        ...her,
        ['cam', x + 20, y - 50, 1.25, 1.8, true],
        ['title', card, '', 2.8],
        ['fx', 'glow', { x, y: y - 60, r: 150, col, dur: 14 }]
      ];
    if (how === 'unbinding')
      return [
        ...open(dlg('endings.unbinding-card'), '#a8ffb0'),
        ['fx', 'unravel', { x, y: y - 50, col: '#a04a58', dur: 4, n: 26, r: 150 }],
        ['shake', 5],
        ['say', '', dlg('endings.unbinding-1')],
        ['cam', x, y - 30, 1, 3, true],
        ['fx', 'ring', { x, y, r: 520, col: '#a8ffb0', dur: 2.6 }],
        ['dim', 0.12, 3],
        ['fx', 'embers', { x, y: y - 20, w: 700, dur: 6, rate: 34, col: '#b8f0a0' }],
        ['wait', 1.4],
        ['say', 'Ysbail', dlg('endings.unbinding-2')],
        ['say', 'Sylvara', dlg('endings.unbinding-3')],
        ['bars', false]
      ];
    if (how === 'burnt')
      return [
        ...open(dlg('endings.burnt-card'), '#ff8a3a'),
        ['move', 'sylvara', x + 5 * T, y + 1.6 * T, 2.2, true],
        ...fire(x, y - 40, 90),
        ['afade', 'ysbail', 0, 3.5, true],
        ['shake', 8],
        ['say', '', dlg('endings.burnt-1')],
        ['cam', x, y - 20, 0.8, 3, true],
        ...[-7, 6, -3, 8].flatMap(d => [...fire(x + d * T, y + ((d % 3) - 1) * T, 70), ['wait', 0.45]]),
        ['say', '', dlg('endings.burnt-2')],
        ['cam', x + 5 * T, y + T, 1.3, 1.6],
        ['say', 'Sylvara', dlg('endings.burnt-3')],
        ['bars', false]
      ];
    return [
      ...open(dlg('endings.bound-card'), '#ffd36a'),
      ['say', 'Sylvara', dlg('endings.bound-1')],
      ['say', 'Ysbail', dlg('endings.bound-2')],
      ['fx', 'orbit', { x, y: y - 40, r: 150, n: 12, col: '#ffd36a', dur: 7 }],
      ['say', 'Sylvara', dlg('endings.bound-3')],
      ['fx', 'ring', { x, y, r: 420, col: '#ffd36a', dur: 2.4 }],
      ['dim', 0.1, 3],
      ['wait', 1.6],
      ['bars', false]
    ];
  }
  const REGARD = { unbinding: 5, burnt: -2, bound: 1 };
  async function ending(api, how) {
    const s = q(api);
    if (s.stage !== STAGE.fallen) return;
    s.stage = STAGE.ended;
    s.ending = how;
    Briar.end(s.briar, canonOf(api), how, api.elapsed());
    api.regardBy('sylvara', REGARD[how]);
    api.deed('syl_' + how);
    api.forgetMaps('wood');
    api.save();
    await scene(api, endScene(api, how));
    // and home, to Olwen
    await api.fadeThrough();
    await api.go('elfhome', 'centre');
    calmly(api, () => thanks(api));
  }
  function thanks(api) {
    const s = q(api);
    if (s.thanked) return;
    const text = {
      unbinding: () => dlg('endings.unbinding-olwen'),
      burnt: () => dlg('endings.burnt-olwen'),
      bound: () => dlg('endings.bound-olwen')
    }[s.ending]();
    s.thanked = 1;
    api.earnTopper('galewood', 'Olwen Derwen');
    api.questSig('sylvara', 'rootsong');
    api.save();
    const song = () => {
      api.toast(dlg('endings.learnt'));
      api.heal(10);
      say(api, 'Sylvara', dlg('endings.rootsong'), [{ label: dlg('endings.thank') }]);
    };
    say(api, 'Olwen Derwen', text, [{ label: dlg('endings.on'), fn: song }]);
  }

  // ── the Deadfall Licence: Pollock, at Gilden's Charterhouse (js/explore_gilden.js asks here first) ──
  function gilden(n, api, base) {
    const s = q(api);
    if (n.role !== 'gd_charter' || s.licence || !s.thanked || s.ending === 'burnt' || !withHer(api))
      return false;
    say(api, 'Ezra Pollock', paras(dlg('licence.terms'), dlg('licence.terms-sylvara')), [
      {
        label: dlg('licence.sign'),
        fn: () => {
          s.licence = 1;
          api.addMoney(ADVANCE);
          if (window.ExploreGilden) ExploreGilden.shift(api, 'quarrender', 1);
          api.approve('syl_licence');
          api.save();
          say(api, 'Ezra Pollock', dlg('licence.signed'));
          api.toast(dlg('licence.done', { pay: Money.say(ADVANCE) }));
        }
      },
      { label: dlg('licence.other'), fn: base }
    ]);
    return true;
  }

  // ── talking to its people ──
  function talk(n, api) {
    switch (n.role) {
      case 'syl_grunna':
        return grunnaTalk(n, api);
      case 'syl_gusk':
        return guskTalk(n, api);
      case 'syl_skrit':
        return skritTalk(n, api);
      case 'syl_varg':
        return vargTalk(n, api);
      case 'syl_ysbail':
        return ysbailTalk(n, api);
      case 'syl_goblin':
        return say(api, title(n), dlg('camp.goblin'));
    }
    const L = dlg.list('camp.feller');
    n.said = ((n.said == null ? (n.role === 'syl_feller2' ? 1 : -1) : n.said) + 1) % L.length;
    say(api, title(n), L[n.said]);
  }

  // ── Sylvara's own word on it, when you talk to her ──
  function allyChoices(al, api) {
    if (!al || al.key !== 'sylvara' || !canonOf(api)) return [];
    const s = q(api);
    const line = () => {
      switch (s.stage) {
        case STAGE.none:
          return api.compKnows('sylvara', 'skin') ? dlg('hers.olwen') : dlg('hers.quiet');
        case STAGE.signs:
          return dlg('hers.signs');
        case STAGE.goblins:
          return dlg('hers.goblins');
        case STAGE.camp:
          return ready2(api) ? dlg('hers.camp') : dlg('hers.camp-not-yet');
        case STAGE.turn:
          return dlg('turn.sap');
        case STAGE.after:
          return dlg('hers.after');
        case STAGE.rally:
          return outer(api) ? dlg('hers.rally') : dlg('hers.rally-not-yet');
        case STAGE.fallen:
          return dlg('hers.fallen');
      }
      return {
        unbinding: () => dlg('hers.done-unbinding'),
        burnt: () => dlg('hers.done-burnt'),
        bound: () => dlg('hers.done-bound')
      }[s.ending]();
    };
    return [{ label: dlg('hers.ask'), fn: () => say(api, al.name, line()) }];
  }

  // ── coming into a map ──
  const add = (api, role, x, y, face) =>
    api.addNpc({ role, x, y, face: face || 1, scale: PEOPLE[role].scale });
  // a spot on the path near where things are: what's found here isn't hidden in a bush
  function pathSpot(api, slot, off) {
    const S = (api.room().slots || {})[slot] || api.room().spawns.start,
      p = api.streetNear(S[0] + (off || 0), S[1]);
    return p || { x: S[0], y: S[1] };
  }
  function onMap(api) {
    const s = q(api),
      id = api.mapId();
    if (!canonOf(api)) return;
    if (id === 'elfhome') {
      if (canBegin(api) && !s.told) {
        s.told = 1;
        api.toast(dlg('olwen.come'));
      }
      if (s.stage >= STAGE.rally) {
        add(api, 'syl_varg', ...HOME_AT.syl_varg);
        add(api, 'syl_grunna', ...HOME_AT.syl_grunna);
        add(api, 'syl_skrit', ...HOME_AT.syl_skrit);
      }
      if (s.ending === 'unbinding')
        B()
          .queen(api)
          .then(() => add(api, 'syl_ysbail', ...HOME_AT.syl_ysbail));
      if (s.stage === STAGE.ended && !s.thanked) calmly(api, () => thanks(api));
      // the lost hexes green a little each week after the Unbinding
      if (s.ending === 'unbinding') {
        const w = Briar.weeks(s.briar, api.elapsed());
        if (w !== s.week) {
          s.week = w;
          api.forgetMaps('wood');
        }
      }
      return;
    }
    if (!isWood(api) || !s.started) return;
    const k = hexOf(api),
      sp = api.room().spawns;
    if (k === 'camp') {
      if (s.stage === STAGE.camp || s.stage === STAGE.turn) {
        if (!s.overrun)
          for (const [r, at, f] of [
            ['syl_grunna', 'grunna', 1],
            ['syl_gusk', 'gusk', -1],
            ['syl_feller1', 'feller1', -1],
            ['syl_feller2', 'feller2', 1],
            ['syl_goblin', 'goblin', -1]
          ])
            add(api, r, sp[at][0], sp[at][1], f);
        if (s.stage === STAGE.turn) return turn(api);
        if (!s.arrived) {
          s.arrived = 1;
          api.toast(dlg('camp.arrive'));
          if (withHer(api)) api.remark('sylvara', dlg('camp.sylvara-arrive'));
          durinSays(api, dlg('camp.durin-arrive'));
        }
      }
      return;
    }
    if (k === 'heart') {
      if (s.stage === STAGE.rally || s.stage === STAGE.fallen)
        B()
          .queen(api)
          .then(() => add(api, 'syl_ysbail', ...sp.ysbail));
      if (s.stage === STAGE.rally && !s.arrived3) {
        s.arrived3 = 1;
        api.toast(dlg('ysbail.arrive'));
        durinSays(api, dlg('ysbail.durin-arrive'));
      }
      return;
    }
    if (s.stage === STAGE.signs) {
      const put = (id, kind, slot, scale) => {
        if (s.signs[id] || s.where[id] !== k) return;
        const p = pathSpot(api, slot, id === 'snare' ? 160 : 0);
        api.addProp({ id: 'syl_' + id, kind, x: p.x, y: p.y + 14, title: '', text: '', scale });
      };
      put('stump', 'efStump', 'centre', 0.55);
      put('snare', 'efRope', 'centre', 0.4);
    }
    if (s.stage >= STAGE.signs && s.stage <= STAGE.turn && s.where.skrit === k && s.goblins !== 'beaten') {
      const p = pathSpot(api, 'lair');
      add(api, 'syl_skrit', p.x, p.y + 10, -1);
    }
  }
  // Durin, if he's come along, after she's had her say
  function durinSays(api, text) {
    const id = api.mapId();
    if (api.withYou('durin')) setTimeout(() => api.mapId() === id && api.remark('durin', text), 8000);
  }
  // where the refugees stand in Elfhome
  const HOME_AT = {
    syl_varg: [1130, 1330, 1],
    syl_grunna: [980, 1450, 1],
    syl_skrit: [1640, 1330, -1],
    syl_ysbail: [860, 690, -1]
  };

  // ── gold stars on the wood's map: hex → note (js/explore_wood.js openMap) ──
  function marks(api) {
    const s = api.quest('sylvara');
    if (!s || !s.started) return {};
    const W = s.where,
      out = {};
    if (s.stage === STAGE.signs) {
      if (!s.signs.stump) out[W.stump] = dlg('marks.stump');
      if (!s.signs.snare) out[W.snare] = dlg('marks.snare');
      if (!s.signs.seer) out[W.seer || '0,0'] = dlg('marks.seer');
    }
    if (s.stage <= STAGE.camp && s.varg !== 'fed' && W.varg) out[W.varg] = dlg('marks.varg');
    if (s.stage === STAGE.goblins) out[W.skrit] = dlg('marks.skrit');
    if (s.stage === STAGE.camp || s.stage === STAGE.turn) out[s.camp] = dlg('marks.camp');
    if (s.stage === STAGE.rally || s.stage === STAGE.fallen) out[s.camp] = dlg('marks.heart');
    return out;
  }

  function journal(api) {
    const s = api.quest('sylvara');
    if (!s || !s.started) return '';
    switch (s.stage) {
      case STAGE.signs:
        return dlg('journal.signs', { n: nSigns(s) });
      case STAGE.goblins:
        return dlg('journal.goblins');
      case STAGE.camp:
        return api.compKnows('sylvara', 'vinewhip') ? dlg('journal.camp') : dlg('journal.camp-not-yet');
      case STAGE.turn:
        return dlg('journal.night');
      case STAGE.after:
        return dlg('journal.after');
      case STAGE.rally:
        return outer(api)
          ? dlg('journal.rally', { who: names(s) || dlg('journal.nobody') })
          : dlg('journal.rally-not-yet');
      case STAGE.fallen:
        return dlg('journal.fallen');
    }
    const end = {
      unbinding: () => dlg('journal.unbinding'),
      burnt: () => dlg('journal.burnt'),
      bound: () => dlg('journal.bound')
    }[s.ending]();
    return end + (s.ending !== 'burnt' && !s.licence ? ' ' + dlg('journal.licence') : '');
  }

  // ── 🧪 Test → 🌿 The Briar → Sylvara's quest: start at any point of it ──
  function jump(api, stage) {
    const c = canonOf(api);
    // the trial's year left no pack: give it one, on the way to the camp
    if (!(c.varg || []).length) c.varg = [{ k: pathHome(c, places(c).camp)[1], n: 5 }];
    const Q = api.quest('sylvara');
    for (const k in Q) delete Q[k];
    api.toLearn('sylvara', stage < STAGE.camp ? ['skin'] : ['skin', 'vinewhip', 'rings']);
    if (!stage) return api.save();
    begin(api);
    const s = q(api);
    s.stage = stage;
    if (stage > STAGE.signs) s.signs = { stump: 1, snare: 1, seer: 1 };
    if (stage > STAGE.goblins) s.goblins = 'friend';
    if (stage > STAGE.camp) {
      s.varg = 'fed';
      s.grunna = 'friend';
      s.overrun = 1;
      s.settled = 'papers';
      B().begin(api, s.camp);
    }
    if (stage > STAGE.rally) s.rally = { varg: 1, grunna: 1, goblins: 1, talons: 1 };
    api.forgetMaps('wood');
    api.save();
  }
  function trial(api, back) {
    const at = (stage, map, spawn) => async () => {
      jump(api, stage);
      await api.go(map || 'wood:camp', spawn || 'start');
    };
    say(api, dlg('jump.title'), dlg('jump.text'), [
      { label: dlg('jump.one'), fn: at(STAGE.none, 'elfhome', 'centre') },
      { label: dlg('jump.two'), fn: at(STAGE.camp) },
      { label: dlg('jump.three'), fn: at(STAGE.after, 'elfhome', 'centre') },
      {
        label: dlg('jump.heart'),
        fn: async () => {
          jump(api, STAGE.rally);
          q(api).rally = { varg: 1, grunna: 1, goblins: 1, talons: 1 };
          await api.go('wood:heart', 'start');
        }
      },
      { label: dlg('jump.ending'), fn: at(STAGE.fallen, 'wood:heart', 'middle') },
      { label: dlg('jump.back'), fn: back }
    ]);
  }

  window.SylvaraQuest = {
    STAGE,
    RALLY,
    buildMap,
    special,
    hexOpts,
    shutWhy,
    knows,
    absent,
    title,
    sprite,
    face,
    placeholder,
    prep,
    talk,
    inspect,
    elfhome,
    gilden,
    seerChoices,
    alphaChoices,
    allyChoices,
    onMap,
    marks,
    journal,
    trial,
    menuLabel: () => dlg('jump.menu'),
    _jump: jump,
    _q: q,
    _heart: heartFight,
    _end: ending,
    _places: places
  };
})();
