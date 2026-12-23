// ═══════════════════════════════════════════════════════════════════════════════
//  THE SECOND ERRANDS' CUTSCENES — js/explore_errand_scenes.js (ExploreErrandScenes)
//  The lecturers' second errands, in the inner districts, are the hard ones, and the user wanted them
//  rewarded with more than text and a fight: cutscenes on the map (js/explore_cutscene.js). Each errand has
//    intro   the first time you walk into its district with the errand on: a title card, the camera
//            to the place, a glimpse of what's there, back to you;
//    payoff  when you get the thing: the place answers (the Molten Well erupts, the wind lifts you to the
//            drifting house, the sky strikes the coil, …);
//    handin  a short flourish in the lecturer's rooms before they speak.
//  js/explore_colleges.js calls them; they change nothing in the game (the quest is done before or after).
// ═══════════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const T = 64;
  const C = () => window.ExploreCutscene;
  const G = i => (window.ExploreCutscene ? window.ExploreCutscene.GLYPHS[i] : '');

  // wait until nothing is in front of the map (a fight's end screen, a dialog, the loading screen),
  // and still on the same map; gives up after `ms` and resolves false
  function whenCalm(api, ms) {
    const id = api.mapId(),
      t0 = Date.now();
    return new Promise(res => {
      let calmFor = 0;
      const tick = () => {
        if (api.mapId() !== id || Date.now() - t0 > (ms || 180000)) return res(false);
        const ok = api.calm ? api.calm() : !api.busy();
        calmFor = ok ? calmFor + 1 : 0;
        if (calmFor >= 3) return res(true);
        setTimeout(tick, 150);
      };
      setTimeout(tick, 150);
    });
  }
  async function run(api, make) {
    if (!C() || !api.calm) return false;
    if (!(await whenCalm(api))) return false;
    let steps;
    try {
      steps = make();
    } catch (e) {
      console.error(e);
      return false;
    }
    if (!steps) return false;
    return C().play(api, steps);
  }

  // the piece nearest a point (or the hero), with its size, else a fallback point
  function obj(api, re, near, fall) {
    const n = near || api.wizPos();
    const o = api.findObj(re, n.x, n.y);
    if (o) return Object.assign({ w: 120, h: 160 }, o, { w: o.w || 120, h: o.h || 160 });
    const f = fall || n;
    return { x: f.x, y: f.y, w: 120, h: 160 };
  }
  const dark = (api, v) => Math.max(api.darkness ? api.darkness() : 0, v);
  const sprite = (api, key) => ((api.fighters || {})[key] || {}).sprite;

  // the ghost ferry: hull, poler, lantern and passengers, drawn in pale blue light
  function drawFerry(c, t, a) {
    const bob = Math.sin(t / 420) * 3,
      x = a.x,
      y = a.y + bob;
    c.globalCompositeOperation = 'lighter';
    const col = al => `rgba(150,215,255,${al})`;
    // hull
    c.fillStyle = col(0.35);
    c.strokeStyle = col(0.8);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 70, y - 14);
    c.quadraticCurveTo(x - 60, y + 6, x - 30, y + 8);
    c.lineTo(x + 40, y + 8);
    c.quadraticCurveTo(x + 66, y + 4, x + 76, y - 16);
    c.closePath();
    c.fill();
    c.stroke();
    // passengers, huddled
    for (let i = 0; i < 5; i++) {
      const px = x - 38 + i * 15,
        ph = 20 + ((i * 7) % 6);
      c.fillStyle = col(0.45);
      c.beginPath();
      c.arc(px, y - 14 - ph, 5, 0, 6.28);
      c.fill();
      c.fillRect(px - 5, y - 14 - ph + 3, 10, ph - 2);
    }
    // the poler at the stern, his pole swinging
    const sx = x + 56,
      sw = Math.sin(t / 700) * 0.25;
    c.fillStyle = col(0.6);
    c.beginPath();
    c.arc(sx, y - 54, 6, 0, 6.28);
    c.fill();
    c.fillRect(sx - 5, y - 48, 10, 34);
    c.strokeStyle = col(0.7);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(sx - 30 * Math.sin(sw) - 4, y - 70);
    c.lineTo(sx + 40 * Math.sin(sw) + 10, y + 26);
    c.stroke();
    // the lantern at the bow
    const lx = x - 70,
      ly = y - 40;
    c.strokeStyle = col(0.6);
    c.beginPath();
    c.moveTo(x - 62, y - 12);
    c.lineTo(lx, ly);
    c.stroke();
    const g = c.createRadialGradient(lx, ly + 6, 0, lx, ly + 6, 40);
    g.addColorStop(0, 'rgba(255,240,190,0.9)');
    g.addColorStop(0.3, 'rgba(255,200,120,0.35)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(lx, ly + 6, 40, 0, 6.28);
    c.fill();
  }

  // ── the intros: a title card, the place, a glimpse, back to you ──
  const TEASE = {
    fire: ['Something still works at the Molten Well. You can hear the hammer from here.', /^lavaWell/],
    air: ['By the rope bridge the wind comes straight up out of the Wound, steady as breath.', /^ropeBridge/],
    lightning: ['The great coil clicks to itself, three storeys of copper, listening.', /^coilBig/],
    arcane: ['Over the Old Schools the books wheel like starlings, and will not come down.', /^scrollRack/],
    water: ['By the Sea-God an old woman is sounding the harbour, counting under her breath.', /^seaGod/],
    earth: ['Somebody is chipping at the Fallen Face. The sound carries a long way.', /^giantHead/],
    ice: ['Frost on every stall. The Winter Fair is still waiting for its customers.', /^furTent/],
    dark: ["Something hangs at the grand tomb's door, held by a chain that moves.", /^tombGrand/]
  };
  function teaseFx(el, o, at) {
    const top = o.y - o.h * 0.6;
    switch (el) {
      case 'fire':
        return [
          ['fx', 'glow', { x: o.x, y: o.y - 30, r: 130, col: '#ff6a20', dur: 6, a: 0.6 }],
          ['fx', 'embers', { x: o.x, y: o.y - 20, w: 40, dur: 5, rate: 30 }]
        ];
      case 'air':
        return [['fx', 'wind', { x: at.x, y: at.y, up: true, w: 50, h: 80, dur: 6, rate: 30 }]];
      case 'lightning':
        return [
          ['fx', 'cloud', { x: o.x, y: o.y - o.h - 70, r: 120, dur: 6 }],
          ['fx', 'ring', { x: o.x, y: top, r: 50, col: '#a8c0ff', flat: 1, dur: 0.8 }]
        ];
      case 'arcane':
        return [
          [
            'fx',
            'orbit',
            {
              x: o.x,
              y: o.y,
              dy: 140,
              n: 9,
              r: 120,
              books: true,
              dur: 6,
              speed: 1.2,
              cols: ['#7a3a2a', '#2a4a6a', '#4a3a6a']
            }
          ]
        ];
      case 'water':
        return [
          ['fx', 'mist', { x: at.x, y: at.y + 20, w: 260, h: 60, dur: 6, a: 0.25 }],
          ['fx', 'ripples', { x: at.x, y: at.y + 30, dur: 5, rate: 2 }]
        ];
      case 'earth':
        return [
          ['fx', 'dust', { x: o.x, y: o.y - o.h * 0.8, w: o.w * 0.35, dur: 4, rate: 35 }],
          ['shake', 4]
        ];
      case 'ice':
        return [
          ['fx', 'snow', { dur: 6, n: 80 }],
          ['fx', 'aurora', { dur: 6, a: 0.35, cols: ['#88c8ff', '#58ffb0'] }]
        ];
      case 'dark':
        return [['fx', 'glow', { x: at.x, y: at.y - 10, r: 70, col: '#b070f0', dur: 6, pulse: 4 }]];
    }
    return [];
  }
  function intro(api, el, R, at, who) {
    return run(api, () => {
      const [line, re] = TEASE[el] || ['', null];
      const o = re ? obj(api, re, at, at) : at;
      const fy =
        el === 'arcane' ? o.y - 120 : el === 'lightning' || el === 'earth' ? o.y - o.h * 0.5 : at.y - 40;
      return [
        ['bars', 1],
        ['title', R.name, who + "'s errand", 2.4],
        ['cam', el === 'water' || el === 'air' ? at.x : o.x, fy, 1.15, 2],
        ...teaseFx(el, o, at),
        el === 'dark' ? ['dim', dark(api, 0.6), 1] : null,
        ['say', '', line],
        ['camHero', 1, 1.6],
        el === 'dark' ? ['dim', dark(api, 0), 1] : null
      ];
    });
  }

  // ── the payoffs ──
  const PAY = {
    fire(api, at) {
      const w = obj(api, /^lavaWell/, at, at),
        h = api.wizPos(),
        ghost = sprite(api, 'echo_fire_strong');
      const ax = w.x + 46,
        ay = w.y + 6;
      const strike = () => [
        ['fx', 'ring', { x: ax - 6, y: ay, r: 90, col: '#ffd36a', dur: 0.7 }],
        ['fx', 'burst', { x: ax - 6, y: ay - 20, n: 55, col: '#ffb040', up: 140, speed: 240 }],
        ['flash', 0.3, '#ffb060'],
        ['shake', 10]
      ];
      return [
        ['bars', 1],
        ['dim', dark(api, 0.62), 1],
        ['cam', w.x, w.y - 70, 1.5, 1.5],
        ['fx', 'glow', { x: w.x, y: w.y - 30, r: 170, col: '#ff6a20', dur: 13, a: 0.7 }],
        ['shake', 7],
        ['fx', 'pillar', { x: w.x, y: w.y - 10, h: 300, w: 56, dur: 3.2 }],
        ['wait', 1.2],
        ghost
          ? [
              'actor',
              'ghost',
              {
                x: ax,
                y: ay,
                src: ghost,
                h: 92,
                alpha: 0,
                over: true,
                glow: '#ff7a2a',
                blend: 'lighter',
                face: -1
              }
            ]
          : null,
        ['afade', 'ghost', 0.8, 1.2],
        [
          'say',
          'The forge-master',
          'Forty years at this well. Forty years, and the iron never once came out wrong.'
        ],
        ...strike(),
        ['wait', 0.7],
        ...strike(),
        ['wait', 0.6],
        ['say', 'The forge-master', 'Take it, then. Light it well.'],
        ['afade', 'ghost', 0, 1.6, true],
        [
          'fx',
          'stream',
          { x0: w.x, y0: w.y - 30, toHero: true, col: '#ffb040', dur: 2.4, travel: 1, arc: 80 }
        ],
        ['wait', 0.8],
        ['camHero', 1.8, 1.4],
        ['fx', 'glow', { hero: true, col: '#ff9a3a', r: 46, dur: 4.5, dy: 24 }],
        ['fx', 'embers', { hero: true, dur: 3.5, rate: 18, w: 10 }],
        ['wait', 0.8],
        ['title', 'The Last Coal', 'From the Molten Well', 2.6],
        ['dim', dark(api, 0), 1]
      ];
      void h;
    },
    air(api, at) {
      const h = api.wizPos(),
        L = 380,
        house = api.pieceSize && api.pieceSize('floatHouse2') ? 'floatHouse2' : null;
      const hx = h.x,
        top = h.y - L;
      return [
        ['bars', 1],
        ['cam', hx, h.y - 60, 1.5, 1],
        ['fx', 'wind', { hero: true, up: true, w: 46, h: 50, dur: 14, rate: 28 }],
        ['fx', 'bubble', { hero: true, col: '#d8f0f8', dur: 13.5, r: 44 }],
        ['wait', 0.8],
        ['camHero', 1.25, 1, true],
        ['lift', L, 4],
        house
          ? [
              'actor',
              'house',
              {
                x: hx + 560,
                y: h.y - 2,
                draw: (c, t, a) => api.piece(house, a.x, top + 70 + Math.sin(t / 900) * 5)
              }
            ]
          : null,
        house ? ['move', 'house', hx + 110, h.y - 2, 3.5] : ['wait', 1.5],
        ['fx', 'glow', { x: hx + 80, y: top - 40, r: 34, col: '#ffe8a0', dur: 6, pulse: 6 }],
        [
          'say',
          '',
          'The window is open, its curtains blowing out over the Wound. On the desk, under a stone, a letter still waits for its reader.'
        ],
        ['fx', 'burst', { x: hx + 80, y: top - 40, n: 40, col: '#f2e6c8', g: 50, speed: 150, size: 3 }],
        [
          'fx',
          'stream',
          { x0: hx + 80, y0: top - 40, toHero: true, col: '#fff8e0', dur: 1.6, travel: 0.8, r: 4, arc: 30 }
        ],
        ['wait', 1.5],
        house ? ['move', 'house', hx - 700, h.y - 2, 6, true] : null,
        ['fx', 'snow', { col: '#f2e6c8', n: 35, dur: 5, drift: 0.01 }],
        ['lift', 0, 3.6],
        ['title', 'The Letter, Unopened', 'Carried down on the updraught', 2.6]
      ];
    },
    lightning(api, at) {
      const c = obj(api, /^coilBig/, at, at),
        h = api.wizPos();
      const mid = c.y - c.h * 0.55,
        sky = c.y - c.h - 60;
      const charge = d => [
        ['fx', 'ring', { x: c.x, y: mid, r: 70, col: '#a8c0ff', flat: 1, dur: 0.7 }],
        ['wait', d]
      ];
      return [
        ['bars', 1],
        ['dim', dark(api, 0.58), 1],
        ['cam', c.x, c.y - c.h * 0.85, 0.9, 1.4],
        ['fx', 'cloud', { x: c.x, y: sky, r: 170, dur: 11 }],
        ['wait', 1.2],
        ['fx', 'bolt', { x0: h.x, y0: h.y - 40, x1: c.x, y1: mid, dur: 0.55, w: 3, branches: 2 }],
        ['fx', 'glow', { x: c.x, y: mid, r: 90, col: '#a8c0ff', dur: 4.5 }],
        ['wait', 0.6],
        ...charge(0.35),
        ...charge(0.3),
        ...charge(0.25),
        ['say', '', 'The coil drinks your strike, and hums, and the hum climbs and climbs…'],
        ['fx', 'bolt', { x0: c.x + 30, y0: sky, x1: c.x, y1: c.y - c.h * 0.85, dur: 1, w: 9, branches: 6 }],
        ['flash', 1, '#ffffff'],
        ['shake', 20],
        ['fx', 'burst', { x: c.x, y: c.y - c.h * 0.8, n: 90, col: '#a8c0ff', speed: 340 }],
        ['fx', 'ring', { x: c.x, y: c.y, r: 240, col: '#a8c0ff', dur: 1.3 }],
        ['wait', 1.2],
        ['fx', 'glyphs', { list: [2, 9], x: c.x, y: sky + 30, size: 50, gap: 80, dur: 5, col: '#a8c0ff' }],
        ['wait', 1],
        ['cam', at.x, at.y - 30, 1.8, 1.6, true],
        ['fx', 'crystal', { x: at.x, y: at.y + 14, col: '#a8c0ff', dur: 6, s: 15, glyph: G(9) }],
        ['wait', 2],
        ['title', 'Glass of the Great Coil', 'What the coil heard', 2.6],
        ['dim', dark(api, 0), 1]
      ];
    },
    arcane(api, at) {
      const x = at.x,
        y = at.y;
      return [
        ['bars', 1],
        ['dim', dark(api, 0.5), 1],
        ['cam', x, y - 80, 1.4, 1.2],
        [
          'fx',
          'orbit',
          {
            x,
            y,
            dy: 80,
            n: 12,
            r: 120,
            books: true,
            cols: ['#7a3a2a', '#2a4a6a', '#4a3a6a', '#3a5a3a'],
            dur: 10,
            speed: 1.6,
            inward: true
          }
        ],
        ['fx', 'glow', { x, y: y - 80, r: 130, col: '#6a8aff', dur: 10, a: 0.5 }],
        ['wait', 1.5],
        ['fx', 'words', { text: '"Gentlemen, and Miss Agnes,"', x, y: y - 170, dur: 3.4, size: 18 }],
        ['wait', 1.6],
        ['fx', 'words', { text: '"there is no such thing', x, y: y - 140, dur: 3.4, size: 18 }],
        ['wait', 1.6],
        ['fx', 'words', { text: 'as a single element."', x, y: y - 112, dur: 3.6, size: 18 }],
        ['wait', 2.6],
        [
          'fx',
          'burst',
          { x, y: y - 40, n: 40, col: '#6a8aff', glyphs: [G(4), G(5), G(3), G(10)], g: -10, speed: 170 }
        ],
        ['flash', 0.25, '#8aa0ff'],
        ['wait', 0.8],
        ['title', "Lumley's Lectures", 'The flying books come home', 2.6],
        ['dim', dark(api, 0), 1]
      ];
    },
    water(api, at) {
      const x = at.x,
        y = at.y;
      return [
        ['bars', 1],
        ['dim', dark(api, 0.62), 1.5],
        ['cam', x + 40, y - 30, 1.25, 1.4],
        ['fx', 'mist', { x, y: y + 30, w: 360, h: 70, dur: 16, a: 0.3 }],
        ['actor', 'ferry', { x: x - 420, y: y + 50, over: true, alpha: 0, draw: drawFerry }],
        ['afade', 'ferry', 0.9, 1.2, true],
        ['fx', 'ripples', { follow: 'ferry', dur: 10, rate: 3 }],
        ['move', 'ferry', x + 420, y + 50, 9, true],
        ['wait', 2],
        ['say', 'Ysella Brine', 'Back and forth, back and forth. Always a penny, and never off a child.'],
        ['say', 'Ysella Brine', 'Well rowed, Coble.'],
        ['afade', 'ferry', 0, 1.6],
        [
          'fx',
          'trail',
          {
            pts: [
              [x - 240, y + 70],
              [x - 90, y + 30],
              [x + 90, y + 80],
              [x + 280, y + 36]
            ],
            col: '#bfe8ff',
            dur: 4.5
          }
        ],
        ['wait', 2.6],
        ['title', "The Ferryman's Run", 'A chart in oilcloth', 2.6],
        ['dim', dark(api, 0), 1]
      ];
    },
    earth(api, at) {
      const g = obj(api, /^giantHead/, at, at);
      const eye = { x: g.x - g.w * 0.14, y: g.y - g.h * 0.58 };
      return [
        ['bars', 1],
        ['cam', g.x, g.y - g.h * 0.5, 1.15, 1.4],
        ['shake', 9],
        ['fx', 'dust', { x: g.x, y: g.y - g.h * 0.85, w: g.w * 0.4, dur: 3.5, rate: 55 }],
        ['wait', 1.2],
        ['fx', 'glow', { x: eye.x, y: eye.y, r: 42, col: '#ffd36a', dur: 10, pulse: 5 }],
        [
          'say',
          '',
          'The Fallen Face shivers. Deep in its left eye something wakes, and looks for the chip in your hands.'
        ],
        [
          'fx',
          'stream',
          { fromHero: true, x1: eye.x, y1: eye.y, col: '#d0a060', dur: 3, travel: 1, arc: 50 }
        ],
        ['wait', 1.6],
        [
          'fx',
          'beam',
          {
            x0: eye.x,
            y0: eye.y,
            x1: eye.x - 60,
            y1: eye.y + 160,
            x2: eye.x + 20,
            y2: eye.y - 900,
            dur: 4.5,
            col: '#ffd36a',
            w: 12
          }
        ],
        ['shake', 5],
        ['say', '', 'It turns, slow as a millstone, and looks north. Toward the Wound.'],
        ['wait', 0.6],
        ['title', "The Mason's Eye", 'A lodestone chip that remembers', 2.6]
      ];
    },
    ice(api, at, opts) {
      const f = obj(api, /^furTent/, at, at),
        x = at.x,
        y = at.y;
      if (opts && opts.stole)
        return [
          ['bars', 1],
          ['dim', dark(api, 0.55), 1],
          ['cam', x, y - 40, 1.4, 1.2],
          ['fx', 'aurora', { cols: ['#88c8ff', '#6a8aff'], a: 0.45, dur: 11 }],
          ['fx', 'snow', { dur: 11, n: 130 }],
          [
            'say',
            '',
            "The Fair is still. Snow settles on the empty stalls. In your hands the shawl is stiff with frost, and then, slowly, it isn't."
          ],
          ['fx', 'glow', { hero: true, col: '#b8e8ff', r: 42, dur: 4, dy: 26 }],
          ['wait', 1.8],
          ['title', "Rime's Shawl", 'Taken', 2.6],
          ['dim', dark(api, 0), 1]
        ];
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (1.1 + (i / 6) * 0.8);
        pts.push([f.x + Math.cos(a) * 220, f.y - 40 + Math.sin(a) * 90 + 60]);
      }
      return [
        ['bars', 1],
        ['cam', x, y - 40, 1.5, 1.2],
        ['fx', 'glow', { x: x + 30, y: y - 10, r: 60, col: '#ffb060', dur: 12 }],
        ['fx', 'embers', { x: x + 30, y: y - 4, w: 16, dur: 2.5, rate: 14, col: '#ffb060' }],
        ['wait', 1.2],
        ['cam', f.x, f.y - 70, 0.95, 2, true],
        ['fx', 'lamps', { pts, dur: 10, gap: 0.5, col: '#ffb050' }],
        ['fx', 'aurora', { dur: 10, cols: ['#58ffb0', '#ffb070'], a: 0.5 }],
        ['wait', 1.5],
        [
          'say',
          '',
          'One by one the lanterns of the Winter Fair come on. Somewhere a fiddle tunes up, and stops, as if it had been paid.'
        ],
        ['wait', 1.5],
        ['title', "Rime's Shawl", 'Paid for, and warm', 2.6]
      ];
    },
    dark(api, at) {
      const t = obj(api, /^tombGrand/, at, at),
        h = api.wizPos();
      const pts = [];
      for (let i = 1; i <= 6; i++) {
        const u = i / 7;
        pts.push([t.x + (h.x - t.x) * u + (i % 2 ? 60 : -60), t.y + (h.y - t.y) * u - 20]);
      }
      return [
        ['bars', 1],
        ['dim', 0.8, 1.2],
        ['cam', at.x, at.y - 40, 1.6, 1.3],
        ['fx', 'unravel', { x: at.x, y: at.y - 20, r: 160, col: '#b070f0', dur: 3.2, n: 18 }],
        [
          'fx',
          'burst',
          {
            x: at.x,
            y: at.y - 20,
            n: 32,
            col: '#b070f0',
            glyphs: [G(6), G(9), G(2), G(4)],
            g: -20,
            speed: 160
          }
        ],
        ['wait', 1.6],
        ['cam', t.x, t.y - t.h * 0.45, 1.1, 1.6],
        ['fx', 'glow', { x: t.x, y: t.y - t.h * 0.3, r: 100, col: '#b070f0', dur: 9 }],
        [
          'fx',
          'words',
          { text: 'On What Comes After', x: t.x, y: t.y - t.h - 10, size: 24, col: '#d8b0ff', dur: 4.5 }
        ],
        ['wait', 2],
        ['fx', 'lamps', { pts, col: '#c890ff', dur: 8, gap: 0.45, r: 52 }],
        ['camHero', 1.2, 2.4, true],
        [
          'say',
          '',
          'The chain is gone. Along the path, the braziers catch one after another, as if they had been waiting to be read to.'
        ],
        ['dim', dark(api, 0), 2.5],
        ['title', 'Chapter the Last', 'Unwoven', 2.6]
      ];
    }
  };
  function payoff(api, el, at, opts) {
    const f = PAY[el];
    if (!f) return Promise.resolve(false);
    return run(api, () => f(api, at || api.wizPos(), opts || {}));
  }

  // ── the hand-ins: a flourish in the lecturer's rooms ──
  function handin(api, el, who) {
    return run(api, () => {
      const h = api.wizPos(),
        d = (api.npcPos && api.npcPos(who)) || { x: h.x + 80, y: h.y };
      const mx = (h.x + d.x) / 2,
        my = (h.y + d.y) / 2,
        dy = d.y - 34;
      const fx = {
        fire: [
          [
            'fx',
            'stream',
            { fromHero: true, x1: d.x, y1: dy, col: '#ffb040', dur: 1.8, travel: 0.8, arc: 40 }
          ],
          ['wait', 1],
          ['fx', 'pillar', { x: d.x, y: d.y - 10, h: 120, w: 26, dur: 2.2 }],
          ['fx', 'glow', { x: d.x, y: dy, r: 140, col: '#ff8a3a', dur: 4, a: 0.6 }]
        ],
        air: [
          ['fx', 'wind', { x: mx, y: my - 30, w: 120, h: 50, dur: 3, rate: 25 }],
          ['fx', 'burst', { x: d.x, y: dy - 20, n: 30, col: '#f2e6c8', g: 60, speed: 140, size: 3 }]
        ],
        lightning: [
          ['fx', 'crystal', { x: mx, y: my, col: '#a8c0ff', dur: 4, s: 12, glyph: G(9) }],
          ['wait', 0.8],
          [
            'fx',
            'glyphs',
            { list: [3, 2, 9, 7], x: mx, y: my - 70, size: 28, gap: 36, dur: 3.2, col: '#a8c0ff', rise: 30 }
          ]
        ],
        arcane: [
          ['fx', 'orbit', { x: d.x, y: d.y, dy: 40, n: 10, r: 50, dur: 4, col: '#6a8aff', size: 3 }],
          [
            'fx',
            'words',
            { text: 'no such thing as a single element', x: mx, y: my - 100, dur: 3.6, size: 14 }
          ]
        ],
        water: [
          [
            'fx',
            'trail',
            {
              pts: [
                [h.x, h.y - 20],
                [mx, my - 60],
                [d.x, dy]
              ],
              col: '#bfe8ff',
              dur: 3.6
            }
          ],
          ['fx', 'ripples', { x: d.x, y: d.y + 6, dur: 3, rate: 2 }]
        ],
        earth: [
          ['fx', 'stream', { fromHero: true, x1: d.x, y1: dy, col: '#d0a060', dur: 2, travel: 0.9 }],
          ['wait', 1],
          ['fx', 'glow', { x: d.x, y: dy, r: 60, col: '#ffd36a', dur: 3, pulse: 6 }],
          ['fx', 'beam', { x0: d.x, y0: dy, x1: d.x, y1: dy - 200, dur: 2.2, col: '#ffd36a', w: 6 }]
        ],
        ice: [
          ['fx', 'glow', { x: d.x, y: dy, r: 70, col: '#b8e8ff', dur: 1.8 }],
          ['wait', 1.2],
          ['fx', 'glow', { x: d.x, y: dy, r: 90, col: '#ffb060', dur: 3 }],
          ['fx', 'embers', { x: d.x, y: dy, w: 14, dur: 2, rate: 12, col: '#ffc080' }]
        ],
        dark: [
          ['dim', 0.75, 0.8],
          ['wait', 0.9],
          ['fx', 'glow', { x: d.x + 20, y: dy - 10, r: 120, col: '#ffd890', dur: 4.5, a: 0.9 }],
          ['fx', 'unravel', { x: d.x, y: dy, r: 90, col: '#b070f0', dur: 2 }],
          ['wait', 0.4],
          ['dim', 0.3, 2]
        ]
      }[el];
      if (!fx) return null;
      return [
        ['bars', 1],
        ['cam', mx, my - 40, Math.max(0.9, Math.min(1.6, 260 / (Math.hypot(d.x - h.x, d.y - h.y) || 1))), 1],
        ...fx,
        ['wait', 2.2]
      ];
    });
  }

  window.ExploreErrandScenes = { intro, payoff, handin, whenCalm, _PAY: PAY };
})();
