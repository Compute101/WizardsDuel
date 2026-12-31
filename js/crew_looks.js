// The Stoneheart Delve's dwarves, each with hair and skin of their own: one figure a trade and sex
// (sprites/mine/crew/<trade>_<m|f>.png) recoloured through the masks the user painted by hand
// (<trade>_<m|f>_look.png: red hair, green skin; tools/cut_crew_masks.py). The colours come from the dwarf's
// name, so a dwarf looks the same every time, in the Delve's painted graphics (js/mine_art.js) and in the
// walkable hold (js/delve_crew.js). Durin's folk come in every colour stone does.
window.CrewLooks = (function () {
  'use strict';
  const DIR = 'sprites/mine/crew/';
  const TRADES = 'miner mason farmer brewer smith keeper bonesetter runesmith engraver soldier'.split(' ');
  // [shadow, highlight, how common]; near the hero creator's (js/explore_hero.js), a little warmer
  const SKIN = {
    pale: ['#5a3830', '#f8dccc', 1],
    fair: ['#6e4230', '#f8d0aa', 3],
    olive: ['#50301a', '#dca676', 2],
    tan: ['#42260f', '#cc8e5a', 2],
    brown: ['#2e1608', '#a86c40', 3],
    deep: ['#1a0c06', '#7e4c2c', 2]
  };
  const HAIR = {
    black: ['#0c0a10', '#4a4650', 3],
    brown: ['#2a160a', '#8a5a32', 3],
    auburn: ['#3a0e06', '#b0482a', 2],
    copper: ['#5a1a04', '#f08a3a', 2],
    blonde: ['#6a421a', '#f4cc7e', 2],
    grey: ['#2c2a2c', '#b8b2ae', 1],
    white: ['#9a9aa0', '#ffffff', 1]
  };
  // on the two darkest skins hair is mostly dark, now and then red, grey or white
  const DARK_HAIR = { black: 6, brown: 3, auburn: 1, copper: 1, grey: 1, white: 1 };

  // a number 0–1 from a name, a different one for each salt
  function roll(name, salt) {
    let h = 2166136261;
    for (const ch of salt + name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function draw(weights, r) {
    const L = Object.entries(weights);
    let q = r * L.reduce((a, e) => a + e[1], 0);
    for (const [k, w] of L) if ((q -= w) < 0) return k;
    return L[0][0];
  }
  const common = table => Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[2]]));
  const SKIN_ODDS = common(SKIN),
    HAIR_ODDS = common(HAIR);
  function lookOf(name) {
    const skin = draw(SKIN_ODDS, roll(name, 'skin:')),
      dark = skin === 'brown' || skin === 'deep';
    return { skin, hair: draw(dark ? DARK_HAIR : HAIR_ODDS, roll(name, 'hair:')) };
  }

  const has = d => TRADES.includes(d.trade);
  // soldiers and drafted dwarves wear the warrior's armour, with the same hair and skin as ever
  const file = d =>
    (d.trade === 'soldier' || d.drafted ? 'warrior' : d.trade) + '_' + (d.sex === 'f' ? 'f' : 'm');
  // one key for each figure in each pair of colours
  const looks = {}; // name → 'skin/hair' (asked for every frame)
  function key(d) {
    if (d.skin && d.hair) return file(d) + '/' + d.skin + '/' + d.hair; // someone whose look is given
    const n = d.name || '';
    if (!looks[n]) {
      const l = lookOf(n);
      looks[n] = l.skin + '/' + l.hair;
    }
    return file(d) + '/' + looks[n];
  }

  const image = src =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('no picture ' + src));
      i.src = src;
    });
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function pixels(img) {
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    return { cv, g, im: g.getImageData(0, 0, cv.width, cv.height) };
  }
  // light to dark becomes the pair's highlight to shadow, so all the painted detail stays
  function paint(img, mask, skin, hair) {
    const { cv, g, im } = pixels(img),
      a = im.data,
      m = pixels(mask).im.data,
      pair = ([lo, hi], top) => ({ lo: rgb(lo), hi: rgb(hi), top }),
      H = pair(HAIR[hair], 0.62),
      S = pair(SKIN[skin], 0.74);
    for (let i = 0; i < a.length; i += 4) {
      if (!m[i + 3]) continue;
      const c = m[i] > 128 ? H : S,
        l = (0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2]) / 255,
        t = Math.max(0, Math.min(1.12, (l - 0.03) / c.top));
      for (let k = 0; k < 3; k++) a[i + k] = c.lo[k] + (c.hi[k] - c.lo[k]) * t; // clamped by the array
    }
    g.putImageData(im, 0, 0);
    return cv;
  }

  // a dwarf's own figure as a canvas (the plain one if the mask can't be had)
  const files = {};
  async function figure(d) {
    const id = file(d),
      [, skin, hair] = key(d).split('/');
    const [img, mask] = await (files[id] =
      files[id] || Promise.all([image(DIR + id + '.png'), image(DIR + id + '_look.png').catch(() => null)]));
    return mask ? paint(img, mask, skin, hair) : img;
  }
  // the same as an address to draw it from (js/explore.js keeps its pictures by address)
  const urls = {};
  function url(d) {
    const k = key(d);
    return (urls[k] =
      urls[k] ||
      figure(d)
        .then(cv => (cv.toBlob ? new Promise(ok => cv.toBlob(ok)) : null))
        .then(b => (b ? URL.createObjectURL(b) : DIR + file(d) + '.png'))
        .catch(() => DIR + file(d) + '.png'));
  }
  // a named dwarf standing in with a trade's figure till their own art is drawn: {trade, sex, skin, hair} →
  // {sprite, face}, the face cut from the figure for the dialog box (x, y, side as shares of its width)
  const FACE = {
    mason_f: [0.29, 0.06, 0.5],
    miner_m: [0.26, 0.06, 0.52],
    runesmith_m: [0.24, 0.05, 0.54]
  };
  async function person(d) {
    const sprite = await url(d);
    try {
      const f = await figure(d),
        w = f.width,
        [x, y, s] = FACE[file(d)] || [0.25, 0.05, 0.52],
        cv = document.createElement('canvas'),
        g = cv.getContext('2d');
      cv.width = cv.height = 256;
      g.fillStyle = '#1a1622';
      g.fillRect(0, 0, 256, 256);
      g.imageSmoothingQuality = 'high';
      g.drawImage(f, x * w, y * w, s * w, s * w, 0, 0, 256, 256);
      return { sprite, face: cv.toDataURL() };
    } catch (e) {
      return { sprite, face: null };
    }
  }
  return { has, key, lookOf, figure, url, person, SKIN, HAIR };
})();
