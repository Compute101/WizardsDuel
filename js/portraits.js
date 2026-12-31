// ═══════════════════════════════════════════════════════════════════════
// PORTRAITS: faces made of parts, one for anybody who needs one. This is the portrait generator from the user's old
// game, Moriquende Mardi, with its own pixel art: a head, ears, eyes, brows, nose, mouth, beard, hair and hat,
// laid over one another in its order and at its places, and recoloured from its flat colours.
//   Portraits.load() → a Promise of true once the parts are in; Portraits.ready says so
//   Portraits.face({ seed, race, tribe, sex, years, beard, scar, coat, look }) → a data URL, or null before then
// The same seed is always the same face; a beard or a scar goes on it without changing the rest. `look` fixes
// anything by name (see LOOK below). The parts are packed by tools/pack_portraits.py.
// ═══════════════════════════════════════════════════════════════════════
const Portraits = (() => {
  'use strict';
  const VER = 2,
    CROP = { x: -7, y: 1, n: 79 }; // the part of the old 64 × 64 frame shown, and more round it for the shoulders: the heads are centred on x 32.5

  // ── colours ──
  const SKIN = {
      human: ['#ffd6c5', '#ffcba3', '#e8b894', '#e0ac69', '#d8905f', '#c28155', '#8d5524', '#7b4934', '#5c3a28'],
      dwarf: ['#ffd6c5', '#ffcba3', '#e8b894', '#d8905f', '#c28155', '#88513a'],
      gnome: ['#ffcfb4', '#f3b890', '#e0a274', '#b87850'],
      nightelf: ['#9a86c0', '#7d6aa6', '#b8a8d8', '#5f5288'],
      seaelf: ['#a8d0c8', '#8ec0ba', '#c4dcc8', '#7fb0bc'],
      elf: ['#ffe2c9', '#ffcba3', '#e8b894', '#d8905f', '#88513a']
    },
    HAIR = {
      human: ['#1a1512', '#2c222b', '#3b3024', '#533d32', '#6a4e42', '#7c3921', '#a56b46', '#b55239', '#b89778', '#debc99'], // prettier-ignore
      dwarf: ['#1a1512', '#533d32', '#7c3921', '#a83c14', '#b55239', '#d06a28', '#debc99', '#8d4a43'],
      gnome: ['#e8e0d4', '#d06a28', '#b55239', '#debc99', '#7c3921', '#a9a9a9'],
      nightelf: ['#f0ecf8', '#d3d3e4', '#c9d4f0', '#2a2040'],
      seaelf: ['#0f6a78', '#2f8a84', '#46b0a0', '#123c5c'],
      elf: ['#fdee87', '#fafad2', '#b55239', '#533d32', '#1a1512']
    },
    // the orc tribes, in the old game's colours; n: how often one turns up if nobody says which. Only the Xangar's
    // men have horns
    TRIBES = {
      urth: { skin: '#38ac00', hair: '#0f0d0d', eyes: '#6d4a11', n: 5 },
      xangar: { skin: '#940000', hair: '#0f0d0d', eyes: '#dd0f0f', horn: '#ff7c00', n: 3 },
      kold: { skin: '#1d585e', hair: '#0f0d0d', eyes: '#7091f2', n: 2 },
      xanthus: { skin: '#927d68', hair: '#0f0d0d', eyes: '#4a494b', n: 1 },
      nekro: { skin: '#f0e4d6', hair: '#221f1d', eyes: '#d8d20a', n: 1 },
      nekrovamp: { skin: '#221f1d', hair: '#f0e4d6', eyes: '#d8d20a', n: 0 },
      daimon: { skin: '#6a1fb6', hair: '#0f0d0d', eyes: '#78ba08', n: 1 }
    },
    // Elves from distant lands (js/trade_engine.js, LANDS), in the colours the user chose for the old game's elven houses:
    // skins, hair, eyes and their cloak. `of`: which race of elf they pass for.
    LANDS = {
      evening: {
        of: 'elf nightelf',
        skin: ['#c39fe1', '#7851a9', '#c9a0dc', '#8f00ff', '#bb3385', '#880085', '#4b0082'],
        hair: ['#3cdfff', '#63e5ff', '#8aecff', '#b1f2ff', '#d8f9ff'],
        eyes: ['#275bf4', '#4a494b', '#7091f2', '#a048f9', '#99a9b0'],
        style: { m: 'ponytail ponytail long longParted shoulder short', f: 'ponytail ponytail long longParted shoulder' },
        coat: '#0040ff'
      },
      greenstair: {
        of: 'elf',
        skin: ['#d2691e', '#c19a6b', '#8b4513', '#954535'],
        hair: ['#03c03c', '#007f66', '#006b3c', '#195905', '#004225', '#013220'],
        eyes: ['#30b408', '#30b408', '#78ba08', '#d8d20a', '#a1960c'],
        style: { m: 'topknot topknot braids shoulderBraids shortBraids long', f: 'braids shoulderBraids braids shortBraids long' },
        coat: '#a8a800'
      },
      amber: {
        of: 'elf',
        skin: ['#ffd700', '#ffcc33', '#ecd540', '#daa520', '#9b870c'],
        hair: ['#9b111e', '#dc143c', '#af4035', '#e97451', '#b22222'],
        eyes: ['#d26c0c', '#d26c0c', '#dd0f0f', '#d8d20a', '#a1960c'],
        style: { m: 'curls longCurls shortCurls shoulder', f: 'curls longCurls longCurls shortCurls longParted' },
        ear: ['elf4', 'elf5'],
        coat: '#ff8c00'
      },
      farwater: {
        of: 'elf seaelf',
        skin: ['#3cdfff', '#63e5ff', '#8aecff', '#b1f2ff', '#d8f9ff'],
        hair: ['#4682b4', '#26619c', '#006994', '#191970', '#120a8f'],
        eyes: ['#99a9b0', '#4a494b', '#7091f2', '#a048f9'],
        style: { m: 'bald quiff longQuiff long', f: 'bald quiff longQuiff longQuiff longParted' },
        coat: '#d3d3d3'
      },
      orchard: {
        of: 'elf',
        skin: ['#3cb371', '#2e8b57', '#8fbc8f', '#d8e4bc', '#77dd77', '#93c572'],
        hair: ['#f4e020', '#fde968', '#fdee87', '#fffbb6', '#fafad2'],
        eyes: ['#99a9b0', '#4a494b', '#7091f2', '#a048f9'],
        style: { m: 'curls longCurls shortBraids shoulderBraids', f: 'curls longCurls braids shoulderBraids' },
        coat: '#11965b'
      },
      whiteshore: {
        of: 'elf',
        skin: ['#d3d3d3', '#f5f5f5', '#a9a9a9', '#838996', '#696969'],
        hair: ['#f4e020', '#fde968', '#fdee87', '#fffbb6', '#fafad2'],
        eyes: ['#275bf4', '#4a494b', '#7091f2', '#a048f9', '#99a9b0'],
        style: { m: 'topknot ponytail quiff longQuiff long shoulder', f: 'bun quiff longQuiff long longParted' },
        coat: '#e50000'
      },
      moonless: {
        of: 'nightelf',
        skin: ['#3b3c36', '#555d50', '#32174d', '#321414', '#480607'],
        hair: ['#f5f5f5', '#f5f5f5', '#d3d3d3', '#a9a9a9', '#838996', '#696969'],
        eyes: ['#dd0f0f', '#dd0f0f', '#dd0f0f', '#dd0f0f', '#dd0f0f', '#dd0f0f', '#dd0f0f', '#a048f9'],
        style: { m: 'topknot ponytail long shoulder', f: 'long longParted braids shoulder' },
        coat: '#bf003b'
      }
    },
    GREY = ['#71635a', '#a39890', '#d6c4c2', '#eae6e0'],
    EYES = {
      human: ['#5a3a1c', '#5a3a1c', '#6e4a22', '#3f6f9c', '#4c7a46', '#6c7078'],
      nightelf: ['#e8d060', '#c84a7c', '#8fd8f0'],
      seaelf: ['#e0b848', '#1c5a70', '#50c8b0']
    },
    CLOTH = ['#b8433a', '#2f6f8c', '#c8922e', '#4a7a4c', '#8a4a7a', '#b8602f', '#d8ccb0', '#3a4a78', '#6a5038'],
    LEATHER = ['#4d3313', '#5c4228', '#33302c', '#6a4a20', '#3c4450'],
    METAL = [['#e6c040', '#b89028'], ['#e6c040', '#b89028'], ['#d0d4da', '#9aa0a8'], ['#c07a38', '#8e5424']]; // prettier-ignore

  // ── the parts ──
  let img = null,
    at = null,
    loading = null;
  function load() {
    if (loading) return loading;
    const pic = new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = 'sprites/portraits/parts.png?v=' + VER;
    });
    const map = fetch('sprites/portraits/parts.json?v=' + VER).then(r =>
      r.ok ? r.json() : Promise.reject(r.status)
    );
    return (loading = Promise.all([pic, map]).then(
      ([i, m]) => {
        img = i;
        at = m;
        return (api.ready = true);
      },
      () => {
        loading = null; // try again next time somebody asks
        return false;
      }
    ));
  }

  // ── colour sums ──
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)),
    str = c => '#' + c.map(v => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join(''), // prettier-ignore
    dark = (h, k = 0.7) => str(hex(h).map(v => v * k)),
    mix = (a, b, k) => str(hex(a).map((v, i) => v + (hex(b)[i] - v) * k)),
    redden = (h, n) => str(hex(h).map((v, i) => (i ? v : v + n)));

  function rng(seed) {
    let r = seed | 0;
    return () => {
      r = (r + 0x6d2b79f5) | 0;
      let t = Math.imul(r ^ (r >>> 15), 1 | r);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── who they are ──
  // a head of hair is [behind the head, on it, in front of the ears]; the last is left off under a hat that ties
  const STYLES = {
      short: ['shortBack', 'side'],
      shortParted: ['shortBack', 'center'],
      cropped: ['shortBack', 'cropped'],
      unkempt: ['shortBack', 'unkempt'],
      shoulder: ['shoulderBack', 'side'],
      shoulderParted: ['shoulderBack', 'center'],
      long: ['longBack', 'longSide', 'longFront'],
      longParted: ['longBack', 'longCenter', 'longFront'],
      braids: ['longBack', 'longCenter', 'longBraidsFront'],
      shortBraids: ['shortBack', 'center', 'shortBraidsFront'],
      shoulderBraids: ['shoulderBack', 'side', 'shoulderBraidsFront'],
      curls: ['shoulderCurlyBack', 'sideCurly', 'shoulderCurlyFront'],
      longCurls: ['longCurlyBack', 'centerCurly', 'longCurlyFront'],
      shortCurls: ['shortCurlyBack', 'sideCurly', 'shortCurlyFront'],
      afro: [null, 'afro1'],
      bigAfro: [null, 'afro2'],
      bowl: [null, 'bowl'],
      bun: [null, 'bun'],
      topknot: [null, 'topknot'],
      ponytail: ['ponytailBack', 'ponytail'],
      sideBuns: [null, 'sideBuns', 'sideBunsFront'],
      upDo: [null, 'upDo'],
      tonsure: [null, 'tonsure'],
      mohawk: [null, 'mohawk'],
      halfShaved: [null, 'halfBald'],
      quiff: ['shoulderBack', 'quiff'],
      longQuiff: ['longBack', 'quiff', 'longFront'],
      bald: [],
      dShort: ['dwarfShortBack', 'dwarfSide'],
      dCropped: ['dwarfShortBack', 'dwarfCropped'],
      dLong: ['dwarfLongBack', 'dwarfSide'],
      dBraids: ['dwarfLongBack', 'dwarfSide', 'shoulderBraidsFront'],
      dBun: [null, 'dwarfBun']
    },
    POOL = {
      human: {
        m: 'short short shortParted cropped unkempt unkempt shoulder shoulderParted ponytail shortCurls bowl bald tonsure topknot',
        f: 'long longParted braids shoulderBraids curls longCurls shoulder shoulderParted bun upDo ponytail sideBuns shortCurls unkempt'
      },
      dark: {
        m: 'cropped cropped afro bald shortCurls topknot',
        f: 'afro bigAfro bun longCurls braids upDo shortCurls'
      },
      dwarf: { m: 'dShort dCropped dLong dBun bald', f: 'dLong dBraids dBraids dBun' },
      gnome: { m: 'dShort dCropped dLong bald', f: 'dLong dBun dBraids' },
      // by how manly they are: not very, middling, very
      orc: {
        m: ['bald cropped', 'bald cropped', 'bald mohawk'],
        f: ['long longParted bun shoulder', 'long longParted bun shoulder', 'bun halfShaved']
      },
      nightelf: { m: 'longQuiff quiff long shoulderParted', f: 'long braids longQuiff longParted upDo' },
      seaelf: { m: 'long shoulder longCurls quiff', f: 'longCurls curls longParted braids' }
    },
    EARS = {
      human: ['ear1', 'ear2'],
      dwarf: ['ear1', 'ear2'],
      gnome: ['ear2', 'elf1'],
      orc: ['ear2', 'orc1', 'orc1', 'orc2'],
      elf: ['elf1', 'elf2'],
      nightelf: ['elf1', 'elf2', 'elf3'],
      seaelf: ['elf4', 'elf5']
    },
    NOSES = {
      human: ['nose1', 'nose2', 'nose3', 'nose4', 'nose5', 'nose7', 'nose8', 'nose9'],
      humanF: ['nose2', 'nose3', 'nose3', 'nose7', 'nose8', 'nose8'],
      dwarf: ['nose4', 'nose5', 'nose6'],
      dwarfF: ['nose3', 'nose4', 'nose5'],
      gnome: ['nose5', 'nose6', 'nose6'],
      orc: ['orcNose1', 'orcNose2', 'nose10', 'nose6'],
      orcF: ['orcNose1', 'orcNose2'],
      elf: ['nose1', 'nose2', 'nose3', 'nose7', 'nose8', 'nose9']
    },
    // hats: the colours that get swapped, and what kind of cloth goes in their place
    HATS = {
      headscarf: { cols: [['#f7f7da', '#bdbdaf'], ['#ee3519', '#bd2c16']] }, // prettier-ignore
      kerchief: { cols: [[null, '#bd2c16']] },
      softCap: { cols: [['#f7f7da', '#bdbdaf']] },
      turban: { cols: [['#f7f7da', '#bdbdaf']] },
      felt: { cols: [['#659635', '#37541d'], ['#f7f7da', '#bdbdaf'], ['#ee3519', '#bd2c16']] }, // prettier-ignore
      wideHat: { cols: [['#ee3519', '#bd2c16']], hide: 1 },
      plumeHat: { cols: [['#ee3519', '#bd2c16']], hide: 1 },
      round: { cols: [] },
      wool: { cols: [] },
      straw: { cols: [] },
      coif: { cols: [['#7a7518', '#565314']] },
      slouch: { cols: [['#865418', '#4d3313']], hide: 1 },
      cap: { cols: [['#865418', '#4d3313']], hide: 1 },
      stocking: { cols: [['#865418', '#4d3313']], hide: 1 },
      fur: { cols: [['#865418', '#4d3313']], hide: 1 },
      furTail: { cols: [['#865418', '#4d3313']], hide: 1 },
      hood: { cols: [['#f7f7da', '#bdbdaf']], ties: 1 },
      circlet: { cols: [], metal: 1 },
      headband: { cols: [['#285105', '#162d03'], ['#514105', '#362c04']] } // prettier-ignore
    },
    WEAR = {
      m: 'softCap softCap kerchief felt round wool straw slouch cap stocking wideHat coif headband fur turban',
      f: 'headscarf headscarf headscarf kerchief softCap straw headband hood round',
      elf: 'circlet circlet hood headband kerchief'
    };

  const words = s => s.split(' ');

  // An orc's tribe, and how manly they are (0 to 2), which is what gives him his tusks, his horns, his hair and his
  // jaw. It has its own dice.
  function orcRoll(p, woman) {
    const r = rng((p.seed || 1) ^ 0x6f7263),
      pick = a => a[Math.floor(r() * a.length)],
      all = Object.keys(TRIBES);
    let k = r() * all.reduce((a, t) => a + TRIBES[t].n, 0);
    const tribe = TRIBES[p.tribe] ? p.tribe : all.find(t => (k -= TRIBES[t].n) < 0) || 'urth',
      T = TRIBES[tribe],
      x = r(),
      manly = x < (woman ? 0.16 : 0.5) ? 2 : x < 0.66 ? (woman ? 0 : 1) : woman ? 1 : 0,
      big = tribe === 'xangar' || manly === 2; // the Xangar have the big tusks whatever they're like
    return {
      tribe,
      manly,
      skin: T.skin,
      hair: T.hair,
      eyes: T.eyes,
      head: woman ? (manly === 2 ? 'male' : pick(['female', 'femaleBig'])) : manly === 2 ? pick(['manly', 'big']) : 'male', // prettier-ignore
      style: pick(words(POOL.orc[woman ? 'f' : 'm'][manly])),
      brow: manly === 2 ? pick(['brow3', 'brow4']) : woman ? 'brow1' : 'brow2',
      mouth: woman ? (big ? 'orcMouthF1' : 'orcMouthF2') : big ? 'orcMouth2' : 'orcMouth1',
      beard: ['beardGoatee', 'beard', 'beardCheek'][manly],
      whiskers: !woman && r() < 0.15 ? 3 : 0,
      horn: T.horn && !woman ? pick([['horn1', 'horn2'], ['horn1', 'horn2', 'horn3', 'horn4', 'horn5'], ['horn3', 'horn4', 'horn5']][manly]) : null, // prettier-ignore
      hornCol: T.horn,
      hornsBroken: [r() < 0.1, r() < 0.1],
      hatOff: r() < 0.6
    };
  }

  // Which distant land an elf's people came from, two times in three; the rest have the colours of SKIN and HAIR above. Its own dice too.
  function elfRoll(p, race, woman) {
    const r = rng((p.seed || 1) ^ 0x656c66),
      pick = a => a[Math.floor(r() * a.length)],
      theirs = Object.keys(LANDS).filter(h => words(LANDS[h].of).includes(race)),
      none = r() < 0.34,
      rolled = pick(theirs),
      land = LANDS[p.land] ? p.land : p.land === 'none' || none ? null : rolled,
      h = LANDS[land];
    if (!h) return { land: null };
    return {
      land,
      skin: pick(h.skin),
      hair: pick(h.hair),
      eyes: pick(h.eyes),
      style: pick(words(h.style[woman ? 'f' : 'm'])),
      ...(h.ear && { ear: pick(h.ear) }),
      coat: h.coat
    };
  }

  // Neck and shoulders by build, in the frame's pixels from the middle: how thick the neck is, how high the slope of
  // the shoulders starts, how far out they go, how far they've dropped by there, how deep the shirt's cut, and
  // whether their arms are bare (which shows the muscle).
  const BUILD = {
    slight: { neck: 6, top: 56, wide: 25, drop: 4, cut: 65 },
    plain: { neck: 8, top: 55, wide: 30, drop: 4, cut: 64 },
    broad: { neck: 10, top: 53, wide: 34, drop: 4, cut: 64 },
    stocky: { neck: 10, top: 55, wide: 32, drop: 3, cut: 64 },
    orc: { neck: 11, top: 52, wide: 37, drop: 4, cut: 68 },
    hulk: { neck: 12, top: 47, wide: 39, drop: 9, cut: 76, bare: true }
  };
  const buildOf = f =>
    f.build ||
    (f.race === 'orc' ? (f.woman ? ['plain', 'broad', 'orc'] : ['broad', 'orc', 'hulk'])[f.manly]
      : f.race === 'dwarf' ? 'stocky'
      : f.woman || f.elf || f.race === 'gnome' ? 'slight'
      : /manly|big|obese/.test(f.head) ? 'broad' : 'plain'); // prettier-ignore

  // everything about a face that comes from its seed, before anything has happened to it
  function roll(p) {
    const orc = p.race === 'orc',
      race = orc || SKIN[p.race] ? p.race : 'human',
      woman = p.sex === 'f',
      old = (p.years || 0) + 0;
    const r = rng(p.seed || 1),
      pick = a => a[Math.floor(r() * a.length)],
      bit = () => [0, 0, 0, 0, 0, -1, 1, 1][Math.floor(r() * 8)],
      odd = k => r() < k;
    const elf = race === 'nightelf' || race === 'seaelf' || race === 'elf',
      small = race === 'dwarf' || race === 'gnome',
      skins = SKIN[race] || SKIN.human, // an orc's skin is their tribe's (orcRoll)
      skinAt = Math.floor(r() * skins.length),
      skin = skins[skinAt],
      deep = race === 'human' && skinAt > 5,
      age = elf ? 0 : Math.floor(r() * 4) + (old > 12 ? 1 : 0); // 0 young to 4 old
    const f = { race, woman, elf, small, skin, age };
    f.head = small ? pick(['dwarf', 'dwarf', 'dwarfBig', 'dwarfObese'])
      : woman ? pick(['female', 'female', 'female', 'femaleBig'])
      : elf ? 'male' : pick(['male', 'male', 'manly', 'big', 'obese']); // prettier-ignore
    f.hair = pick((race === 'human' && deep ? HAIR.human.slice(0, 3) : HAIR[race]) || HAIR.human);
    const g = r(),
      grey = pick(GREY);
    if (!elf && age >= 3 && g < (age - 2) * 0.45) f.hair = mix(f.hair, grey, 0.55 + 0.45 * g);
    f.style = pick(
      words((deep ? POOL.dark : orc ? POOL.human : POOL[race] || POOL.nightelf)[woman ? 'f' : 'm'])
    );
    f.eyes = pick(EYES[race] || EYES.human);
    if (deep) f.eyes = '#4a2c14';
    f.eye = woman ? pick(['eye1', 'eye2', 'eye3', 'eyeRound', 'eyeRound']) : pick(['eye1', 'eye2', 'eye3', 'eye4', 'eye6']); // prettier-ignore
    if (elf) f.eye = pick(['eye2', 'eye3', 'eye6']);
    f.ex = pick([0, 0, 0, 1, -1]);
    f.ey = pick([0, 0, 0, 1, -1]);
    f.brow = woman || elf ? pick(['brow1', 'brow1', 'brow2']) : pick(['brow2', 'brow3', 'brow4']);
    f.browMood = pick([0, 0, 0, 1, 2, 3]);
    f.by = Math.max(bit(), f.ey < 0 ? -1 : -2);
    f.ear = pick(EARS[race]);
    f.nose = pick((woman && NOSES[race + 'F']) || NOSES[race] || NOSES.elf);
    f.ny = bit();
    f.apex = odd(0.25) && !woman ? pick(['apex1', 'apex3']) : null;
    f.mouth = woman ? pick(['mouth1', 'mouth3', 'mouth2']) : pick(['mouth1', 'mouth1', 'mouth2', 'mouth4']); // prettier-ignore
    f.mood = pick([0, 0, 0, 1, 1, 1, 2]);
    f.chin = woman || elf ? null : pick([null, null, 'chin1', 'chin3', 'chin4']);
    const ck = r(); // rolled whatever their age, so growing older never changes the rest
    f.cheek = age > 1 && ck < 0.5 ? 'cheek1' : ck > 0.85 ? 'cheek2' : null;
    // whiskers: the shape they'd have, and whether they've any
    f.beard = small ? pick(['beardBigCheekLong', 'beardBigLong', 'beardWaveyLong', 'beardBigCheekLong'])
      : pick(['beard', 'beardCheek', 'beardManly', 'beardBigCheek', 'beardWavey', 'beardCheekLong', 'beardGoatee', 'beardChin']); // prettier-ignore
    if (/big|obese/.test(f.head)) f.beard = pick(['beardBig', 'beardBigCheek', 'beardBigCheekLong']);
    f.tache = small ? pick(['tacheLarge', 'tacheBroom', 'tacheHandlebarLong', 'tacheHandlebar']) : pick(['tacheHandlebar', 'tacheBroom', 'tacheHandlebarLong', 'tachePencil', 'tache1', 'tache3']); // prettier-ignore
    const b = r();
    f.whiskers = woman || elf ? 0 : race === 'dwarf' ? 3 : b < 0.26 ? 3 : b < 0.4 ? 1 : b < 0.58 ? 2 : 0; // 1 a moustache, 2 unshaven, 3 the lot
    // and what they've put on
    f.metal = pick(METAL);
    f.ring = odd(woman || elf ? 0.5 : 0.25)
      ? pick(['ring1', 'ring1', 'ring2', 'ring3', 'ring4', 'ring5'])
      : null;
    f.oneRing = !woman && odd(0.7);
    f.hat = odd(0.42) ? pick(words(WEAR[elf ? 'elf' : woman ? 'f' : 'm'])) : null;
    f.hatCols = [pick(CLOTH), pick(CLOTH), pick(CLOTH)];
    if (/slouch|cap$|stocking|fur|coif/.test(f.hat || '') && f.hat !== 'softCap')
      f.hatCols[0] = pick(LEATHER);
    f.glasses = odd(race === 'gnome' ? 0.2 : 0.05) ? (race === 'gnome' && odd(0.5) ? 'goggles' : 'glasses') : null; // prettier-ignore
    f.coat = pick(CLOTH);
    f.scarf = odd(0.5) ? pick(CLOTH) : null;
    f.scarAt = pick(['cheekScar1', 'cheekScar2', 'cheekScar3', 'eyeScar1', 'eyeScar2']);
    f.scarSide = odd(0.5);
    if (orc) {
      const o = orcRoll(p, woman);
      Object.assign(f, o);
      if (age >= 3 && g < (age - 2) * 0.45) f.hair = mix(o.hair, grey, 0.55 + 0.45 * g);
      if (o.horn || o.hatOff) f.hat = null; // there's no hat made that goes over horns
    }
    if (elf) Object.assign(f, elfRoll(p, race, woman));
    return f;
  }

  // ── drawing ──
  const cache = {};
  // LOOK: any field of roll()'s by name (head, skin, hair, style, eyes, eye, brow, nose, mouth, mood, whiskers,
  // beard, tache, ring, hat, hatCols, glasses, quills, coat, scarf, age …), to settle a named person's face
  function face(p) {
    if (!at) return null;
    const key = JSON.stringify([
      p.seed,
      p.race,
      p.tribe,
      p.land,
      p.sex,
      p.years > 12,
      !!p.beard,
      !!p.scar,
      p.coat,
      p.look
    ]);
    if (cache[key]) return cache[key];
    const f = { ...roll(p), ...(p.coat && { coat: p.coat }), ...p.look };
    if (p.beard && !f.woman) f.whiskers = 3;
    const cv = document.createElement('canvas');
    cv.width = cv.height = CROP.n;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    const tmp = document.createElement('canvas'),
      tx = tmp.getContext('2d', { willReadFrequently: true });

    // The old game drew the small parts at a whole number of screen pixels to one of theirs and the heads and hair at
    // the true size, so on its screen everything small came out a little nearer the middle than its numbers say.
    // These are where they really landed (w and h: the part's own little frame).
    const near = (v, n) => Math.round((v + n / 2) * 0.914 - n / 2);

    // a part at a place in the old frame, its flat colours swapped for these, turned round for the other side
    function put(name, x, y, swap, o = {}) {
      const a = name && at[name];
      if (!a) return;
      const [sx, sy, w, h, dx, dy] = a;
      tmp.width = w;
      tmp.height = h;
      tx.drawImage(img, sx, sy, w, h, 0, 0, w, h);
      if (swap) {
        const d = tx.getImageData(0, 0, w, h),
          px = d.data;
        const to = {};
        for (const k in swap) if (swap[k]) to[parseInt(k.slice(1), 16)] = hex(swap[k]);
        for (let i = 0; i < px.length; i += 4) {
          const c = px[i + 3] && to[(px[i] << 16) | (px[i + 1] << 8) | px[i + 2]];
          if (c) [px[i], px[i + 1], px[i + 2]] = c;
        }
        tx.putImageData(d, 0, 0);
      }
      cx.save();
      cx.globalAlpha = o.alpha || 1;
      cx.translate(-CROP.x, -CROP.y);
      if (o.flip) {
        cx.translate(x + o.flip, y); // flip: the width of the part's own little frame
        cx.scale(-1, 1);
        cx.drawImage(tmp, dx, dy);
      } else cx.drawImage(tmp, x + dx, y + dy);
      // some long beards were cut off flat by the old frame (the rest round off by themselves): carry them on down
      const solid = n => tx.getImageData(0, n, w, 1).data.filter((v, i) => i % 4 === 3 && v).length;
      if (o.end && y + dy + h > 63 && solid(h - 1) > w * 0.7)
        for (let k = 0; k < 9; k++) {
          const inset = Math.round((w / 2) * (1 - Math.sqrt(1 - ((k + 1) / 10) ** 2)));
          cx.drawImage(
            tmp,
            inset,
            h - 2 - k,
            w - inset * 2,
            1,
            x + dx + inset,
            y + dy + h + k,
            w - inset * 2,
            1
          );
        }
      cx.restore();
    }
    // both sides of the face: the art is drawn facing one way (`left` says which side it was drawn for)
    const small = (name, x, y, w, h, swap, o) => put(name, near(x, w), near(y, h), swap, o);
    const pair = (name, lx, rx, y, w, h, swap, left) => {
      small(name, lx, y, w, h, swap, left ? {} : { flip: w });
      small(name, rx, y, w, h, swap, left ? { flip: w } : {});
    };

    const S1 = dark(f.skin),
      S2 = dark(S1),
      skin = { '#c77878': f.skin, '#bd6060': S1, '#9e4242': S2 },
      H = { '#f9f200': f.hair, '#ccc500': dark(f.hair) },
      hat = f.hat && HATS[f.hat],
      style = STYLES[f.style] || [],
      hatY = f.small && f.hat !== 'hood' ? 4 : at[f.head][5] - at.male[5];
    const H2 = {};
    if (hat) {
      hat.cols.forEach(([a, b], i) => {
        const c = f.hatCols[i];
        if (a) H2[a] = c;
        H2[b] = a ? dark(c) : c;
      });
      if (hat.metal) Object.assign(H2, { '#eee819': f.metal[0], '#ddd94c': f.metal[1] });
    }
    // hair that stands up doesn't fit under a hat
    let [back, on, front] = style;
    if (hat && !hat.metal && f.hat !== 'headband') {
      if (/^(bun|topknot|upDo|mohawk|sideBuns|dwarfBun|afro)/.test(on || '')) on = f.small ? 'dwarfCropped' : 'cropped'; // prettier-ignore
      if (hat.ties) front = null;
    }

    // neck and shoulders, which the old portraits did without
    cx.save();
    cx.translate(-CROP.x, -CROP.y);
    const box = (x, y, w, h, c) => {
      cx.fillStyle = c;
      cx.fillRect(x, y, w, h);
    };
    if (f.hat === 'hood') put('hoodBack', 0, 0, H2);
    cx.restore();
    if (back) put(back, 0, 0, { ...H, '#f9f200': dark(f.hair, 0.85), '#ccc500': dark(f.hair, 0.62) });
    cx.save();
    cx.translate(-CROP.x, -CROP.y);
    const B = BUILD[buildOf(f)],
      seam = dark(f.coat, 0.62),
      lit = mix(f.coat, '#ffffff', 0.22);
    const foot = CROP.y + CROP.n,
      glow = mix(f.skin, '#ffffff', 0.18),
      sleeve = B.wide - (B.bare ? 14 : 8); // where the arm begins
    for (let x = CROP.x; x < CROP.x + CROP.n; x++) {
      const d = Math.abs(x - 32); // from the middle
      if (d > B.wide) continue;
      const run = Math.max(0, d - B.neck) / (B.wide - B.neck), // 0 at the neck to 1 at the arm
        top = d <= B.neck ? 46 : Math.round(B.top + B.drop * run + 7 * run ** 9), // the slope, then the arm's round
        shirt = Math.max(top, Math.round(B.cut - d * 0.95)),
        arm = d > sleeve;
      box(x, top, 1, foot - top, d <= B.neck ? S2 : S1);
      if (B.bare) {
        // the slope from neck to shoulder and the top of the chest, with the neck's shadow under the chin
        if (d > B.neck) box(x, top + 1, 1, 7, f.skin);
        box(x, 65 - Math.round(d * 0.3), 1, foot, f.skin);
        box(x, 71 + Math.round((d - 8) ** 2 / 18), 1, foot, S1);
      }
      if (arm && B.bare) {
        // a bare arm: light on the shoulder's cap, its shadow, and the muscle below it
        const cap = 13 - Math.round(((d - sleeve - 7) / 4) ** 2 * 1.4);
        box(x, top + 1, 1, cap, f.skin);
        if (d > sleeve + 2 && d < sleeve + 10) box(x, top + 2, 1, 3, glow);
        box(x, top + cap + 3, 1, foot, d > B.wide - 5 ? S1 : f.skin);
        if (d === sleeve + 1) box(x, top + 4, 1, foot, S2);
      } else {
        box(x, shirt, 1, foot - shirt, arm ? dark(f.coat, 0.84) : f.coat);
        box(x, shirt, 1, 1, shirt > top ? seam : lit); // the hem of the neck, or light along the shoulder
        if (d === sleeve) box(x, B.bare ? top : top + 4, 1, foot, seam);
      }
    }
    if (B.bare) box(32, 64, 1, 11, S1); // the chest
    if (f.scarf && !B.bare) {
      const w = Math.max(9, B.neck + 1);
      box(32 - w, 55, w * 2 + 1, 4, f.scarf);
      box(32 - w, 58, w * 2 + 1, 1, dark(f.scarf));
    }
    cx.restore();

    // a neck as wide as the jaw needs the head's shadow on it, or the one runs into the other
    if (B.bare) {
      const shade = { '#c77878': S2, '#bd6060': S2, '#9e4242': S2 };
      cx.save();
      cx.beginPath();
      cx.rect(0, 49 - CROP.y, CROP.n, CROP.n);
      cx.clip();
      for (const [x, y] of [[-1, 1], [1, 1], [0, 3]]) put(f.head, x, y, shade); // prettier-ignore
      cx.restore();
    }
    put(f.head, 0, 0, skin);
    const lined = { '#bd6060': S1, '#9e4242': S1 };
    if (f.age > 2) small('foreheadLines', 20, 18, 31, 13, lined);
    pair(f.eye + '.0', 23 - f.ex, 38 + f.ex, 33 + f.ey, 10, 6, { ...skin, '#3bba0a': f.eyes }, false);
    if (f.age > 3) pair('tired', 25 - f.ex, 40 + f.ex, 38 + f.ey, 6, 2, lined, true);
    if (f.age > 1) pair('crow' + (f.age > 3 ? 1 : f.age > 2 ? 2 : 3), 20 - f.ex, 47 + f.ex, 35 + f.ey, 4, 3, lined, true); // prettier-ignore
    const browCol = { '#f9f200': dark(f.hair, 0.9), '#ccc500': dark(f.hair) };
    pair(f.brow + '.' + f.browMood, 18 - f.ex, 37 + f.ex, 26 + f.by, 16, 10, browCol, false);
    if (f.cheek) pair(f.cheek, 21, 40, 39, 10, 12, skin, true);
    if (f.chin && f.whiskers < 3) small(f.chin, 30, 56, 11, 5, skin);
    if (f.age > 1) pair('mouthLines' + (f.age > 2 ? 2 : 1), 26, 35, 46 + f.ny, 10, 8, skin, true);
    if (f.whiskers === 2) {
      const c = dark(f.hair);
      put(/big|obese/.test(f.head) ? 'beardBig' : f.small ? 'beardBig' : 'beard', 0, 0, { '#f9f200': c, '#ccc500': c }, { alpha: 0.35 }); // prettier-ignore
    }
    if (f.whiskers === 3) put(f.beard, 0, 0, H, { end: true });
    const lip = redden(S1, f.woman ? 60 : 0);
    small(f.mouth + '.' + f.mood, 24, 48, 23, 10, { ...skin, '#bd6060': lip, '#9e4242': redden(S2, f.woman ? 60 : 30) }); // prettier-ignore
    if (f.whiskers === 1 || f.whiskers === 3) small(f.tache, 24, 45, 23, 15, H);
    if (p.scar) {
      const n = f.scarAt,
        eye = /eye/.test(n);
      small(n, f.scarSide ? (eye ? 39 : 40) : eye ? 22 : 21, eye ? 31 : 40, 10, 10, { '#d2c1c1': mix(f.skin, '#ffe8e0', 0.62) }, f.scarSide ? { flip: 10 } : {}); // prettier-ignore
    }
    small(f.nose, 29, 35 + f.ny, 13, 17, skin);
    if (f.apex) small(f.apex, 29, 32 + f.ny, 13, 9, skin);
    if (on) put(on, 0, 0, H);
    const earSkin = { '#bd6060': S1 };
    pair(f.ear + '.0', 3, 46, 14, 22, 32, earSkin, true);
    if (f.ring) {
      const m = { '#eee819': f.metal[0], '#ddd94c': f.metal[1] };
      small(f.ring, 16, 40, 7, 10, m);
      if (!f.oneRing) small(f.ring, 48, 40, 7, 10, m, { flip: 7 });
    }
    // spectacles go where the eyes are, which is lower than the art has them (its lenses are about row 31)
    if (f.glasses) put(f.glasses, 0, near(33 + f.ey, 6) - (f.glasses === 'goggles' ? 29 : 28));
    // the braids were drawn to lie over a human's hair, and a short head's hair starts lower down
    if (front) put(front, 0, f.small ? at.dwarf[5] - at.male[5] : 0, H);
    if (hat) put(f.hat === 'hood' && f.small ? 'hoodDwarf' : f.hat, 0, hatY, H2);
    if (f.horn)
      [0, 1].forEach(i => {
        const h = { '#f6c926': f.hornCol, '#a5840d': dark(f.hornCol) };
        small(f.horn + (f.hornsBroken[i] ? '.1' : '.0'), i ? 41 : 8, 10, 21, 25, h, i ? {} : { flip: 21 });
      });
    // a clerk's quills, stuck through her hair
    if (f.quills)
      for (let i = 0; i < 13; i++) {
        cx.fillStyle = i < 5 ? '#8a7448' : i % 3 ? '#fbf8ee' : '#cfc6ae';
        cx.fillRect(19 + i, 14 - i, i < 5 ? 1 : 2, 1);
        cx.fillRect(43 - i, 14 - i, i < 5 ? 1 : 2, 1);
      }
    return (cache[key] = cv.toDataURL());
  }

  const api = { load, face, roll, ready: false, TRIBES, SKIN, HAIR, STYLES, HATS };
  return api;
})();
window.Portraits = Portraits;
