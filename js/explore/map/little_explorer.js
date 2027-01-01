// A little explorer (a profile under 8): no story, a few kind places, and a gentler Corvanthe.
'use strict';

// ── Little explorer (a profile under 8, js/profiles.js) ──
// Just walk about, look at things and hear the music: no story (no quests, lectures, plot or incidents;
// townsfolk only say hello), every spell known and cast with a tap (no glyph minigame: startExploreBattle's
// `easy`), gentle fights (foes at half strength, the easy AI, no wounds kept), no tiredness, no warbands.
// A few lone ruffians (halberdiers gone bad; his "evil boxers", but never called that in the game; no spill)
// wander KID_BOXER_MAPS so there's something to fight, and Corvanthe's outer ring (KID_CITY) is open in a
// gentler shape (kidMap): its own ruins, weather and music, but in clear daylight with no graves or gallows, and
// weak Echoes that come one at a time. (Not sweet: he's there for an adventure.) The inner ring stays shut. The mini games and the trading cards are
// js/explore_kids.js. The campaign waits until they're older.
const KID_AGE = 8;
const KID_MAPS = new Set([
  'wrenford',
  'hollowmere',
  'corvanthe_road',
  'gilden',
  'elfhome',
  'anvilmoot',
  'inn_eynham',
  'inn_lantern',
  'inn_copperhythe',
  'inn_chepstead'
]);
const KID_CITY = new Set([
  'cindergate',
  'heights',
  'spirewatch',
  'collegium',
  'drowned_quarter',
  'quarry_ward',
  'frostmarket',
  'gloamside'
]);
KID_CITY.forEach(id => KID_MAPS.add(id));
// how much a district's own colours are brightened, to a clear day (0-1, a colour dodge: by 1 / (1 - n))
const KID_LIGHT = {
    cindergate: 0.18,
    spirewatch: 0.36,
    collegium: 0.25,
    drowned_quarter: 0.38,
    quarry_ward: 0.14,
    gloamside: 0.46
  },
  KID_FX = { shade: 'motes' }, // its own weather, but for Gloamside's drifting shade
  // its few grim things: broken stone instead, as everywhere else in the ruins
  KID_SWAP = {
    graves: 'rubble3',
    gallows: 'craneBroken1',
    gallowsHook: 'lanternPostBroken',
    hoodedShrine: 'brokenStatue',
    mausoleum: 'tower',
    catacomb: 'brokenArch'
  },
  KID_ECHO = { size: 0.9, sight: 0.75, chase: 0.6 }; // little Echoes: their size, how far they see, how fast they come
// a map as a little explorer sees it (getMap): only Corvanthe's is changed. A swapped piece keeps its place in the
// list, as doors and Echoes are known by it
function kidMap(m) {
  if (!isKid() || !KID_CITY.has(m.id)) return m;
  if (!m._kid)
    m._kid = Object.assign({}, m, {
      haze: null,
      // the same tune in a major key, for him alone: he found the real one frightening (tools/music/corvanthe_junior.py)
      music: m.music && m.music.replace('corvanthe/', 'corvanthe/junior/'),
      daylight: KID_LIGHT[m.id] || 0,
      storm: 0,
      dark: 0,
      fx: KID_FX[m.fx] || m.fx,
      objects: m.objects.map(o => {
        const to = KID_SWAP[o[0].replace(/_[a-z]+$/, '')];
        return to && rects[to] ? [to, o[1], o[2]] : o;
      }),
      echoes: (m.echoes || []).map(e =>
        Object.assign({}, e, { little: true, foes: [['echo_' + e.el + '_weak', 0]] })
      )
    });
  return m._kid;
}
// in Corvanthe, or in a house there, as a little explorer: always a sunny day
const kidCity = () =>
  !!MAP && isKid() && KID_CITY.has(MAP.id.startsWith('room:') ? MAP.id.slice(5).split('#')[0] : MAP.id);
// what's in a house there: something sparkly to take, often, and never anybody to fight
function kidRoomEv(id, el) {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const k = h % 10;
  if (k < 4) return { type: 'spill', el, n: 1 };
  if (k < 7) return { type: 'treasure', purse: 6 + (h % 13), potion: false, chest: k < 6 };
  return { type: 'empty' };
}
const KID_PLACES = [
  'wrenford',
  'hollowmere',
  'corvanthe_road',
  'gilden',
  'moriquende',
  'eynham',
  'lantern',
  'chepstead',
  'copperhythe',
  'anvilmoot',
  'corvanthe'
];
const KID_BOXER_MAPS = { hollowmere: 4, corvanthe_road: 5 };
const KID_BOXERS = ['halberdier']; // a halberdier guard who chases you
const KID_BOXER_PAY = 3; // a few copper pennies for knocking one down
const KID_HELLO = dlg.list('KID_HELLO.hello-there-little-wizard');
function isKid() {
  const P = typeof Profiles !== 'undefined' ? Profiles : null; // a script-level const, not on window
  if (!P || !P.ageOf) return false;
  const a = P.ageOf();
  return a != null && a < KID_AGE;
}
const kidBarredMap = id => {
  if (!id) return false;
  const m = id.startsWith('room:') ? id.slice(5).split('#')[0] : id;
  return !KID_MAPS.has(m);
};
// a few lone boxers on the streets for a little explorer, well away from where you arrive
const Kids = () => window.ExploreKids;
function kidBoxers() {
  roadsOf();
  const spawns = Object.values(MAP.spawns || {}),
    far = i => {
      const x = (i % COLS) * T + T / 2,
        y = Math.floor(i / COLS) * T + T / 2;
      return spawns.every(p => Math.hypot(p[0] - x, p[1] - y) > 9 * T) && !blocked(x, y);
    },
    pool = roadList.filter(far),
    out = [];
  for (let i = 0; i < KID_BOXER_MAPS[MAP.id] && pool.length; i++) {
    const t = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    out.push({
      id: 'kid' + i,
      kid: true,
      foes: [[KID_BOXERS[i % KID_BOXERS.length], 0]],
      x: (t % COLS) * T + T / 2,
      y: Math.floor(t / COLS) * T + T / 2,
      r: 140
    });
  }
  return out;
}
const kidBarredLoc = l => isKid() && !!l.map && kidBarredMap(l.map);

// a little explorer's Corvanthe (KID_LIGHT): dark colours brightened by 1 / (1 - n), keeping their hue
function brighten(g, n, x, y, w, h) {
  const v = Math.round(n * 255);
  g.globalCompositeOperation = 'color-dodge';
  g.fillStyle = `rgb(${v},${v},${v})`;
  g.fillRect(x, y, w, h);
  g.globalCompositeOperation = 'source-over';
}
let bright = null; // {of, cv}: the district's tinted pieces, brightened once (only the last one is kept)
function brightAtlas(A, n) {
  if (!bright || bright.of !== A) {
    const cv = document.createElement('canvas'),
      g = cv.getContext('2d');
    cv.width = A.naturalWidth || A.width;
    cv.height = A.naturalHeight || A.height;
    g.drawImage(A, 0, 0);
    brighten(g, n, 0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'destination-in'; // back to the pieces' own edges
    g.drawImage(A, 0, 0);
    bright = { of: A, cv };
  }
  return bright.cv;
}
