// ═══════════════════════════════════════════════════════════════════════
// THE COUNTING HOUSE'S ART (js/counting_house.js): sailors' faces, drawn as pixels from each one's own seed, so
// everybody has a face of their own and keeps it, and the goods' icons (SVG). Stand-ins until the user's sheets:
// the faces are fp_faces_1 / 2, the goods sheet 110 (docs/art-prompts.md 1y and 2; js/placeholders.js).
// ═══════════════════════════════════════════════════════════════════════
const HouseArt = (() => {
  'use strict';
  const N = 28;
  const SKIN = {
    human: [
      ['#f0c8a0', '#cf9a72'],
      ['#e2ad80', '#b87f56'],
      ['#c98a5a', '#9c623a'],
      ['#a0683e', '#774628'],
      ['#7a4a2c', '#57311c'],
      ['#563320', '#3b2114']
    ],
    orc: [
      ['#8fa85a', '#667c3c'],
      ['#b86a4a', '#8c4830'],
      ['#a98cc0', '#7e6496']
    ],
    gnome: [
      ['#f0bc96', '#d08a66'],
      ['#d89a70', '#ac6f4a']
    ],
    dwarf: [
      ['#e8b088', '#bc7e58'],
      ['#dcd0e4', '#b0a2bc']
    ],
    nightelf: [
      ['#9a86c0', '#6e5c94'],
      ['#b8a8d8', '#8a7aac']
    ],
    seaelf: [
      ['#a8d0c8', '#78a49e'],
      ['#c4dcc8', '#92b0a0']
    ]
  };
  const HAIR = ['#2a1c18', '#4a2e1c', '#7a4824', '#b06a30', '#d8a850', '#8c8c90', '#e4e0d8'],
    ELVEN = { nightelf: ['#e8e4f4', '#cfd4ee', '#30264a'], seaelf: ['#2f8a84', '#4ab0a0', '#246070'] };
  const CLOTH = ['#b8433a', '#2f6f8c', '#d8a23a', '#4a7a4c', '#8a4a7a', '#c86a3a', '#e8dcc0', '#3a4a78'];
  const COAT = { master: '#2c3e66', mate: '#3f5f7a', carpenter: '#8a6238', cook: '#e6dcc8', mage: '#6a3f8c' };
  const cache = {};

  function rng(seed) {
    let r = seed | 0;
    return () => {
      r = (r + 0x6d2b79f5) | 0;
      let t = Math.imul(r ^ (r >>> 15), 1 | r);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const shade = (hex, k) =>
    '#' +
    [1, 3, 5]
      .map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.substr(i, 2), 16) * k))).toString(16))
      .map(x => x.padStart(2, '0'))
      .join('');

  // a sailor's face, as a data URL: p is { id, face (the seed), race, sex, trade, years, marks, look }
  function face(p) {
    const beardOn = (p.marks || []).some(m => m.k === 'beard'),
      scar = (p.marks || []).some(m => m.k === 'scar'),
      key = [p.id, p.trade, beardOn, scar].join();
    if (cache[key]) return cache[key];
    const r = rng(p.face || 1),
      pick = a => a[Math.floor(r() * a.length)],
      race = SKIN[p.race] ? p.race : 'human',
      L = p.look || {};
    const g = Array.from({ length: N }, () => Array(N).fill(null));
    const set = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c;
    };
    const box = (x0, y0, x1, y1, c) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c);
    };
    const oval = (cx, cy, rx, ry, c, when) => {
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++)
          if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!when || when(x, y)))
            set(x, y, typeof c === 'function' ? c(x, y) : c);
    };
    const [skin, dark] = L.skin ? SKIN.human[L.skin] : pick(SKIN[race]),
      hair = L.hair || pick(ELVEN[race] || HAIR),
      hairD = shade(hair, 0.7),
      coat = L.coat || COAT[p.trade] || pick(CLOTH),
      wide = race === 'orc' ? 7.6 : race === 'dwarf' || race === 'gnome' ? 7.2 : 6.4 + r() * 0.8,
      tall = race === 'gnome' || race === 'dwarf' ? 7.4 : 8 + r() * 0.6;
    const woman = p.sex === 'f',
      style = L.style || (woman ? pick(['long', 'long', 'bun', 'curls', 'short', 'plait']) : pick(['short', 'short', 'crop', 'bald', 'curls', 'long'])); // prettier-ignore
    // long hair hangs behind
    if (style === 'long') oval(14, 14, wide + 2, 10, hairD);
    if (style === 'curls') oval(14, 11, wide + 2.6, 8.4, (x, y) => ((x + y) % 3 ? hair : hairD));
    // shoulders
    box(4, 23, 23, 27, coat);
    box(6, 22, 21, 22, coat);
    box(4, 23, 4, 23, null);
    box(23, 23, 23, 23, null);
    box(17, 23, 22, 27, shade(coat, 0.8));
    const neck = pick(CLOTH);
    box(11, 18, 16, 22, dark);
    if (r() < 0.6 || L.scarf) box(10, 21, 17, 22, L.scarf || neck);
    // head
    oval(14, 12, wide, tall, (x, y) => (x > 14 + wide * 0.42 || y > 12 + tall * 0.72 ? dark : skin));
    // ears
    const el = Math.floor(14 - wide),
      er = Math.ceil(13 + wide);
    if (race === 'nightelf' || race === 'seaelf')
      for (let i = 0; i < 4; i++) {
        set(el - i, 12 - i, i ? dark : skin);
        set(er + i, 12 - i, dark);
        set(el - i, 13 - i, skin);
        set(er + i, 13 - i, dark);
      }
    else {
      const k = p.look && p.look.ears ? 1 : 0;
      box(el - k, 11, el, 13, skin);
      box(er, 11, er + k, 13, dark);
    }
    // eyes, brows, nose, mouth
    const ex = 10 + (wide > 7 ? 0 : 1),
      ew = 17 - (wide > 7 ? 0 : 1),
      iris = race === 'orc' ? '#e8c840' : pick(['#3a2a20', '#2f5f7a', '#3f6a40', '#50402c']);
    for (const x of [ex, ew]) {
      set(x, 12, '#fff8ec');
      set(x + (x === ex ? 1 : -1), 12, iris);
      const b = race === 'nightelf' || race === 'seaelf' ? hairD : shade(hair, 0.6);
      set(x, 10, b);
      set(x + (x === ex ? 1 : -1), 10, b);
      if (woman) set(x, 11, '#3a241c');
    }
    const big = race === 'gnome' ? 2 : r() < 0.3 ? 1 : 0;
    box(13, 13, 14, 14, dark);
    if (big) box(12, 14, 15, 14 + (big > 1 ? 1 : 0), race === 'gnome' ? '#d8785a' : dark);
    const smile = L.smile != null ? L.smile : r() < 0.55;
    box(12, 17, 15, 17, woman ? '#a8443c' : shade(dark, 0.62));
    if (smile) {
      set(11, 16, shade(dark, 0.7));
      set(16, 16, shade(dark, 0.7));
    }
    if (race === 'orc') {
      set(11, 16, '#fff4dc');
      set(16, 16, '#fff4dc');
      set(11, 15, '#fff4dc');
      set(16, 15, '#fff4dc');
    }
    // whiskers
    const whisk = beardOn || (!woman && !L.shaved && (race === 'dwarf' || r() < 0.34));
    if (whisk) {
      oval(14, 14.5, wide - 0.2, 6.6 + (race === 'dwarf' ? 2.6 : 0), (x, y) => ((x * 2 + y) % 5 ? hair : hairD), (x, y) => y >= 15 && !(y === 17 && x > 11 && x < 16)); // prettier-ignore
      box(12, 15, 15, 15, hair);
    } else if (!woman && !L.shaved && r() < 0.25) box(11, 16, 16, 16, hair);
    // hair on top
    const top = (y1, c) =>
      oval(14, 12, wide + 0.7, tall + 1, (x, y) => (x > 18 ? hairD : c), (x, y) => y <= y1 || (y <= 12 && (x <= el + 1 || x >= er - 1))); // prettier-ignore
    if (style !== 'bald') top(style === 'crop' ? 5 : 7, hair);
    if (style === 'bun') oval(14, 2.6, 3, 2.6, hair);
    if (style === 'curls')
      for (let x = 7; x < 21; x += 2) {
        set(x, 3, hair);
        set(x, 7, hairD);
      }
    if (style === 'plait')
      for (let i = 0; i < 11; i++) box(20 + (i % 2), 13 + i, 21 + (i % 2), 13 + i, i % 3 ? hair : hairD);
    // on their head
    const hat = L.hat || (r() < 0.5 ? pick(['scarf', 'wool', 'cap']) : null),
      hc = L.hatCol || pick(CLOTH);
    if (hat === 'scarf') {
      oval(
        14,
        11,
        wide + 1,
        tall + 0.6,
        (x, y) => (x > 18 ? shade(hc, 0.78) : hc),
        (x, y) => y <= 6
      );
      box(el, 7, er, 7, shade(hc, 0.7));
      box(21, 7, 23, 8, hc);
      box(22, 9, 23, 11, shade(hc, 0.8));
    } else if (hat === 'wool') {
      oval(
        14,
        9.5,
        wide + 0.9,
        8.4,
        (x, y) => (y % 2 ? hc : shade(hc, 0.86)),
        (x, y) => y <= 6
      );
      box(el, 6, er, 7, shade(hc, 0.72));
    } else if (hat === 'cap') {
      box(el + 1, 2, er - 1, 5, hc);
      box(el - 1, 6, er + 1, 6, shade(hc, 0.6));
      box(16, 2, er - 1, 5, shade(hc, 0.82));
    } else if (hat === 'quills') {
      for (let i = 0; i < 7; i++) {
        set(9 + i, 6 - i, '#f4f0e4');
        set(19 - i, 6 - i, '#d8c8a8');
      }
    }
    if (L.glasses || (!L.plain && r() < 0.1)) {
      for (const x of [ex, ew - 1]) {
        box(x - 1, 13, x + 2, 13, '#8a7448');
        set(x - 1, 12, '#8a7448');
        set(x + 2, 12, '#8a7448');
      }
    }
    if (L.hoops || r() < 0.3) {
      set(el, 14, '#ffd24a');
      set(er, 14, '#ffd24a');
      if (L.hoops) {
        set(el, 15, '#ffd24a');
        set(er, 15, '#ffd24a');
      }
    }
    if (L.freckles || r() < 0.15) for (const x of [10, 12, 15, 17]) set(x, 14 + (x % 2), dark);
    if (scar) for (let i = 0; i < 4; i++) set(17 + (i > 1 ? 1 : 0), 13 + i, '#f4d8c8');
    // a dark line round the whole of it
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const x2 = c.getContext('2d');
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let col = g[y][x];
        if (
          !col &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ].some(([a, b]) => (g[y + b] || [])[x + a])
        )
          // prettier-ignore
          col = '#20140e';
        if (!col) continue;
        x2.fillStyle = col;
        x2.fillRect(x, y, 1, 1);
      }
    return (cache[key] = c.toDataURL());
  }
  // the people with names of their own
  const LOOKS = {
    fp_tolla: { id: 'tolla', sex: 'f', trade: 'master', face: 5, look: { skin: 1, hair: '#c89048', style: 'short', freckles: 1, coat: '#34568a', shaved: 1, plain: 1, hat: 'none', smile: false } }, // prettier-ignore
    fp_beck: { id: 'beck', sex: 'm', trade: 'hand', face: 9, look: { skin: 5, hair: '#1c1410', style: 'crop', ears: 1, coat: '#e8e0cc', scarf: '#b8433a', shaved: 1, plain: 1, hat: 'none', smile: true } }, // prettier-ignore
    fp_dorrit: { id: 'dorrit', sex: 'f', trade: 'clerk', face: 14, look: { skin: 1, hair: '#efece4', style: 'bun', glasses: 1, coat: '#e0b83c', scarf: '#2a2420', hat: 'quills', smile: false } }, // prettier-ignore
    fp_corvo: { id: 'corvo', sex: 'f', trade: 'keeper', face: 21, look: { skin: 2, hair: '#1c1414', style: 'curls', hoops: 1, coat: '#d8788c', hat: 'scarf', hatCol: '#c8302c', plain: 1, smile: true } } // prettier-ignore
  };
  function faceOf(p) {
    const id = p.art;
    const real = id && window.Placeholders && Placeholders.realFace(id);
    if (real) return real;
    return face(
      id && LOOKS[id] ? { ...p, ...LOOKS[id], id: LOOKS[id].id, marks: p.marks, race: 'human' } : p
    );
  }

  // ── the goods ── 32 × 32, chunky, a dark line round each
  const O = 'stroke="#2a1a10" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const ICON = {
    barley: `<path ${O} fill="#d8b070" d="M8 12q-3 8 0 15q8 3 16 0q3-7 0-15q-3-3-5-3h-6q-3 0-5 3z"/><path ${O} fill="#b88a48" d="M12 9q4-3 8 0l1-4q-5-2-10 0z"/><path ${O} fill="none" d="M16 24v-8m0 3l-3-3m3 3l3-3m-3 6l-3-3m3 3l3-3"/>`,
    butter: `<path ${O} fill="#c8d4dc" d="M5 19h22l-3 8h-16z"/><path ${O} fill="#ffe27a" d="M8 11l12-3 5 3v8h-17z"/><path ${O} fill="#f4c84a" d="M8 11h12v8h-12z"/>`,
    salt: `<path ${O} fill="#eef2f4" d="M6 24l4-13 8-4 8 6 1 11-8 4z"/><path ${O} fill="#c4d0d8" d="M18 7l1 21 8-4-1-11z"/><path d="M11 14l3-2M11 20l4-1" ${O}/>`,
    bacon: `<path ${O} fill="#c8564a" d="M6 9q10-5 20 0l1 14q-11 6-22 0z"/><path d="M8 13q8-4 16 0M8 18q8-4 17 0M9 23q7-3 15 0" fill="none" stroke="#fbe0cc" stroke-width="2.6"/>`,
    tiles: `<path ${O} fill="#dfe8f2" d="M9 5h17v17h-17z"/><path ${O} fill="#f7fafc" d="M5 10h17v17h-17z"/><path fill="none" stroke="#2f62a8" stroke-width="1.8" d="M8 13h11v11h-11zM13.500 13v11M8 18.500h11"/>`,
    apricots: `<path ${O} fill="#a87840" d="M5 17h22l-3 10h-16z"/><circle cx="11" cy="14" r="5" ${O} fill="#f49a3a"/><circle cx="21" cy="14" r="5" ${O} fill="#e8812c"/><circle cx="16" cy="10" r="5" ${O} fill="#ffb450"/><path d="M16 6l2-3" ${O}/>`,
    brass: `<path ${O} fill="#e0a83c" d="M16 5l2 3 4-1 1 4 4 1-1 4 3 2-3 3 0 4-4 0-2 3-4-1-4 1-2-3-4 0 0-4-3-3 3-2-1-4 4-1 1-4 4 1z"/><circle cx="16" cy="17" r="5" ${O} fill="#7a4a1c"/>`,
    clocks: `<path ${O} fill="#8a4c28" d="M7 14l9-10 9 10v13h-18z"/><circle cx="16" cy="17" r="6" ${O} fill="#fff4d8"/><path d="M16 13v4l3 2" ${O} fill="none"/><path d="M13 27v3M19 27v3" ${O}/>`,
    china: `<path ${O} fill="#f8f6f0" d="M8 13h14q1 13-7 13t-7-13z"/><path ${O} fill="none" d="M22 15q6 0 4 5t-6 3"/><path ${O} fill="#f8f6f0" d="M8 16l-5-3 1 5 5 4z"/><path ${O} fill="#dcd8cc" d="M10 13q5-7 10 0z"/><circle cx="15" cy="8" r="1.500" ${O} fill="#f8f6f0"/>`,
    silk: `<path ${O} fill="#8a5ac0" d="M6 11h16v14h-16z"/><ellipse cx="22" cy="18" rx="4" ry="7" ${O} fill="#b48ae0"/><path ${O} fill="none" d="M22 14q2 4 0 8"/><path ${O} fill="#a878d8" d="M6 25q-3 3 2 4l8-1v-3z"/>`,
    spice: `<path ${O} fill="#f0e0c4" d="M9 11h14v14q-7 4-14 0z"/><path ${O} fill="#c8382c" d="M9 15q7 3 14 0v10q-7 4-14 0z"/><path ${O} fill="#9a6a38" d="M10 6h12v5h-12z"/>`,
    spill: `<path ${O} fill="#48b8f0" d="M16 3l6 9-2 15h-8l-2-15z"/><path fill="#c8f0ff" d="M16 6l-3 7 2 12 1-1z"/><path ${O} fill="#2f8cc8" d="M22 16l4 3-2 8h-4zM10 16l-4 3 2 8h4z"/>`
  };
  const svg = (inner, cls) =>
    `<svg class="ch-ic ${cls || ''}" viewBox="0 0 32 32" aria-hidden="true">${inner}</svg>`;
  const good = (g, cls) => svg(ICON[g] || '', cls);
  const cat = () =>
    svg(
      `<path ${O} fill="#e08a3c" d="M9 28q-3-8 2-13l-1-8 4 3q3-1 5 0l3-2v7q5 5 2 13z"/><path ${O} fill="none" d="M24 26q5-1 4-7"/><path d="M13 14v1M18 14v1" ${O}/><path fill="#fff0dc" d="M13 18h5l-1 7h-3z"/>`
    );
  return { face, faceOf, LOOKS, good, cat, svg, ICON };
})();
window.HouseArt = HouseArt;
