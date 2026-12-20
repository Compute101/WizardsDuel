// The Laboratory's bench: brewing a healing draught from spill (docs/potions-design.md, "As built: the bench").
// Unlocked once Fizzwick's samples are in (js/explore_year.js); it replaces his old "2 spill for a potion".
// Two stations, real chemistry with Wrenford's names:
//   1. Titration. The spill is dissolved into a sharp liquor (a strong acid), and you neutralise it from a
//      burette of lime water (a strong base) with red-leaf (red cabbage juice) as the indicator: red in acid,
//      violet at neutral, blue, teal, green and yellow as it goes alkaline. Strong acid against strong base, so
//      the pH leaps at the endpoint: one drop takes it from pink to green. The bulk colour lags the burette
//      (where the drop lands it flashes; swirl to mix).
//   2. Distillation at the alembic. The neutralised liquor holds three fractions that boil at different
//      temperatures: the heads (light spirits), the heart (the draught) and the tails (water and fusel). The
//      still head's thermometer climbs, holds at each boiling point while that fraction comes over, then climbs
//      again; you switch the receiver to keep only the heart. A high flame is quicker but smears the
//      fractions together, and too high boils over (a scald, soot, and slops in your receiver).
// The two scores make the grade: a Greater draught, a Healing draught, a Lesser one, or a muddled mixture
// (no use, but Fizzwick can unweave it back into its spill: failure costs only time).
// ExploreLab.brew(api, {elem, face, name}) → Promise<{grade, item, t, d}>; api is Explore's folkApi.
(function () {
  'use strict';
  // ── numbers ──
  const T = {
    V0: 25, // mL of liquor pipetted into the flask
    Cb: 0.1, // mol/L, the lime water in the burette
    veq: [14, 22], // mL the endpoint can fall at
    drop: 0.05, // mL a drop
    pour: 0.9, // mL a second, the stopcock open
    dripMs: 240, // a held Drop button drips this often
    mixTau: 0.9, // s for a drop to mix in on its own
    swirlTau: 0.14, // s while swirling
    swirlMs: 650,
    perDrop: 9 // points lost a drop off the endpoint, past the first
  };
  const D = {
    // the fractions: boiling point (°C), how much (units), colour
    heads: { bp: 64, n: 8, col: '#e8f4ff', name: 'heads' },
    heart: { bp: 82, n: 16, name: 'heart' },
    tails: { bp: 92, n: 40, col: '#a6a48e', name: 'tails' },
    room: 20,
    // the pot heads for room + flame × reach (°C) with a time constant of tau seconds; once it's at a
    // fraction's boiling point it holds there, and the heat it would have climbed with boils the fraction off
    reach: 125,
    tau: 11,
    rate: 0.075, // units a second for each °C the flame would carry it past the boiling point
    maxRate: 2.5,
    smear0: 0.02, // the next fraction's share of the vapour, at the gentlest boil
    smearRate: 0.06, // and this much more a unit a second
    frothAt: 0.8, // a flame above this froths a boiling pot up (Hard: a little lower)
    froth: 0.32, // how fast, a second (a quarter of a second's grace on the way down)
    tailsEnd: 14, // s after the heart is all over before Fizzwick douses it himself
    maxS: 150 // s at most
  };
  const GRADES = [
    { at: 85, item: 'potionGreater', name: 'Greater draught' },
    { at: 62, item: 'potion', name: 'Healing draught' },
    { at: 40, item: 'potionLesser', name: 'Lesser draught' }
  ];
  // Water and Earth spill brew remedies instead (docs/potions-design.md, "What each spill brews"): they mend
  // slowly over hours rather than at once. The same three grades.
  const REMEDY_SPILL = { water: 1, earth: 1 };
  const REMEDY_OF = { potionGreater: 'remedyGreater', potion: 'remedy', potionLesser: 'remedyLesser' };
  const brewsRemedy = e => !!REMEDY_SPILL[e];
  // An elixir (docs/potions-design.md, "Elixirs"; Fizzwick hands the bench o.elixir = {id, name, text}) has
  // no strengths: a Greater brew fills ELIXIR_GREATER bottles, a good or Lesser one a single bottle.
  const ELIXIR_GREATER = 2;
  const FAIL_BELOW = 20; // either station below this, and it's muddled whatever the other did
  const BREW_MIN = 90; // game minutes at the bench
  // Unweaving a muddle (`o.unweave`): dissolve it hot and crystallise the quintessence back out of the tangle.
  // The crystallisation station alone; this score or better gets the spill back, less leaves the muddle as it
  // was (only time lost, the user's rule for every failure at the bench).
  const UNWEAVE_PASS = 40,
    UNWEAVE_MIN = 40; // game minutes
  // red-leaf: the indicator's colour by pH (red cabbage)
  // (the leap at the endpoint runs from about pH 4 to 10 in one drop, so violet spans it)
  const RED_LEAF = [
    [1, [208, 33, 59]],
    [2.5, [224, 64, 122]],
    [4, [150, 68, 170]],
    [7, [112, 78, 190]],
    [10, [86, 86, 204]],
    [10.6, [50, 110, 210]],
    [11.2, [40, 156, 160]],
    [12, [63, 174, 74]],
    [13, [217, 210, 58]]
  ];
  const HEART_COL = {
    fire: '#ff8a3a',
    water: '#4aa8e0',
    ice: '#a8e0ff',
    lightning: '#9aa8ff',
    earth: '#c8a070',
    air: '#e0dcf4',
    arcane: '#b07aff',
    dark: '#9a6ac8'
  };

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  function leafColour(pH) {
    const s = RED_LEAF;
    if (pH <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++)
      if (pH <= s[i][0]) {
        const t = (pH - s[i - 1][0]) / (s[i][0] - s[i - 1][0]);
        return s[i - 1][1].map((c, k) => Math.round(lerp(c, s[i][1][k], t)));
      }
    return s[s.length - 1][1];
  }
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  // the pH of the flask after v mL of lime water (strong acid, strong base, water's own ions near neutral)
  function pHAt(Ca, v) {
    const d = (Ca * T.V0 - T.Cb * v) / (T.V0 + v),
      h = (d + Math.sqrt(d * d + 4e-14)) / 2;
    return -Math.log10(h);
  }
  // titration score: drops off the endpoint
  function titrationScore(v, veq) {
    const off = Math.abs(v - veq) / T.drop;
    return Math.round(clamp(100 - T.perDrop * Math.max(0, off - 1), 0, 100));
  }
  // distillation score from what's in the draught's receiver
  function distilScore(kept) {
    const tot = kept.heads + kept.heart + kept.tails,
      yld = kept.heart / D.heart.n,
      pure = tot ? kept.heart / tot : 0;
    return {
      score: Math.round(clamp((yld * pure * pure - 0.25) / 0.45, 0, 1) * 100),
      yld,
      pure
    };
  }
  // the grade from every station's score (a pair (t, d) still works, for the old sims)
  function gradeOf(...sc) {
    if (Array.isArray(sc[0])) sc = sc[0];
    if (!sc.length || sc.some(x => x < FAIL_BELOW)) return null;
    const q = sc.reduce((a, b) => a + b, 0) / sc.length;
    return GRADES.find(g => q >= g.at) || null;
  }
  // which stations each brew goes through (docs/potions-design.md, "As built: the stations")
  const RECIPES = {
    draught: ['weigh', 'heat', 'titrate'],
    remedy: ['assay', 'heat', 'distil'],
    elixir: ['titrate', 'distil', 'crystal']
  };
  const STATION_NAME = {
    assay: 'The flame assay',
    weigh: 'The balance',
    heat: 'The water bath',
    titrate: 'Titration',
    distil: 'The alembic',
    crystal: 'Crystallisation'
  };
  const STATION_HOW = {
    assay: 'Hold grains of the spill in the flame and say whether each is pure or cut with something else.',
    weigh: "Weigh out the herb on the balance in the recipe's proportion.",
    heat: 'Keep the bath hot enough to drive the reaction, and cool it before it runs away.',
    titrate: 'Titrate the liquor to neutral with lime water: red-leaf turns violet.',
    distil: 'Distil it, keeping only the heart.',
    crystal: 'Cool it slowly to grow big, clean crystals.'
  };
  const planOf = o => (o.elixir ? RECIPES.elixir : brewsRemedy(o.elem) ? RECIPES.remedy : RECIPES.draught);

  // ── the flame assay (remedies) ──
  // Every salt colours a flame its own way; each spill carries one, so a grain of it burns that colour, and a
  // grain cut with another spill flickers now and then with the other's. Three grains, at least one of each.
  const FLAME = {
    fire: ['strontium', '#ff2a1a', 'scarlet'],
    air: ['sodium', '#ffc21a', 'yellow'],
    lightning: ['barium', '#a8e05a', 'apple green'],
    arcane: ['potassium', '#c49aff', 'lilac'],
    water: ['copper', '#2ad0b0', 'blue-green'],
    earth: ['calcium', '#ff7a2a', 'brick red'],
    ice: ['caesium', '#6a7aff', 'blue-violet'],
    dark: ['lithium', '#d01050', 'crimson']
  };
  const ASSAY = {
    grains: 3,
    burn: { easy: 7, normal: 5.5, hard: 4.5 }, // seconds a grain burns
    flick: { easy: [1.3, 260], normal: [0.9, 170], hard: [0.6, 110] }, // flickers a second, ms each
    choices: 3, // contaminants offered (Normal, Hard)
    halfRight: 0.6 // right that it's cut, wrong about what with
  };
  function assayGrains(elem, rnd = Math.random) {
    const others = Object.keys(FLAME).filter(e => e !== elem),
      cut = [true, false, rnd() < 0.5];
    for (let i = cut.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [cut[i], cut[j]] = [cut[j], cut[i]];
    }
    return cut.map(c => {
      const g = { cut: c ? others[Math.floor(rnd() * others.length)] : null };
      if (c) {
        const pool = others.filter(e => e !== g.cut).sort(() => rnd() - 0.5);
        g.offer = [g.cut, ...pool.slice(0, ASSAY.choices - 1)].sort(() => rnd() - 0.5);
      } else g.offer = others.sort(() => rnd() - 0.5).slice(0, ASSAY.choices);
      return g;
    });
  }
  // a grain's mark: said 'pure' or a contaminant ('cut' on Easy)
  function assayMark(g, said) {
    if (said === 'pure') return g.cut ? 0 : 1;
    if (!g.cut) return 0;
    return said === 'cut' || said === g.cut ? 1 : ASSAY.halfRight;
  }

  // ── the balance (healing draughts) ──
  // The spill's weighed out on one pan; the herb that tempers it goes in by the recipe's proportion, weighed
  // against brass weights on the other pan.
  const HERBS = {
    fire: 'feverfew',
    lightning: 'feverfew',
    air: 'mint',
    ice: 'mint',
    arcane: 'comfrey',
    dark: 'comfrey'
  };
  const WEIGH = {
    ratio: { feverfew: [2, 3], mint: [1, 2], comfrey: [3, 4] }, // herb : spill, by weight
    spill: { feverfew: [12, 15, 18, 21, 24], mint: [12, 14, 16, 18, 20], comfrey: [12, 16, 20, 24] }, // g
    weights: [10, 5, 2, 2, 1, 0.5], // the box of brass weights
    flow: 2.4, // g a second, holding Add
    pinch: [0.25, 0.4],
    near: 0.3, // g: within this is perfect
    per: 12, // points lost each further 0.3 g
    full: 3 // g off for the beam to lie on its stop
  };
  function weighScore(herb, target) {
    const e = Math.abs(herb - target);
    return Math.round(clamp(100 - (WEIGH.per * Math.max(0, e - WEIGH.near)) / WEIGH.near, 0, 100));
  }

  // ── the water bath (healing draughts and remedies) ──
  // The reaction runs faster the hotter it is (twice as fast every 8°) and gives off heat as it goes, so past
  // about 70° it feeds itself: keep it in the band with the bellows and the cold water. Over 85° it scorches;
  // at 100° it foams over.
  const HEAT = {
    start: 20,
    k0: 0.03, // a second at 60°
    dbl: 7, // ° to double the rate
    Q: 60, // ° a unit of reaction gives off
    bellows: 7, // ° a second, working the bellows
    cold: 14, // ° a second, pouring cold water round the flask
    loss: 0.04, // the bath's own cooling, a second for each ° over the room
    band: [70, 80],
    scorch: 85,
    scorchRate: 0.03, // burn a second for each ° over scorch
    foam: 100,
    done: 0.97,
    maxS: 45
  };
  function heatStep(h, dt, bellows, cold) {
    const k = HEAT.k0 * Math.pow(2, (h.T - 60) / HEAT.dbl) * (1 - h.p),
      dp = Math.min(1 - h.p, k * dt);
    h.p += dp;
    h.T +=
      (bellows ? HEAT.bellows : 0) * dt -
      (cold ? HEAT.cold : 0) * dt -
      HEAT.loss * (h.T - 20) * dt +
      HEAT.Q * dp;
    if (h.T > HEAT.scorch) h.burn += (h.T - HEAT.scorch) * HEAT.scorchRate * dt;
    if (h.T >= HEAT.foam) {
      h.T = 60;
      h.p = Math.max(0, h.p - 0.15);
      h.burn += 0.1;
      h.foams = (h.foams || 0) + 1;
      return 'foam';
    }
    return null;
  }
  const heatScore = h => Math.round(clamp((h.p - 0.6) / 0.37, 0, 1) * 100 - Math.min(100, 120 * h.burn));

  // ── crystallisation (elixirs) ──
  // The hot liquor holds more dissolved than it can once cool. Cool it and it goes supersaturated; past a
  // point it crashes out in a shower of small crystals that trap the mother liquor (cloudy); a seed crystal
  // dropped in as it saturates gives a few to grow on, and slow cooling keeps them growing clean.
  const CRYST = {
    start: 90,
    k: 0.06, // how fast the dish follows the bath
    bath: [55, 0], // warm sand to ice
    sol: T => clamp((T - 5) / 65, 0.08, 1.3), // what the liquor holds at T (1 = the whole charge)
    crash: 0.12, // supersaturation that crashes it out
    grow: 0.25,
    seeds: 3,
    imp: [0.004, 0.03], // impurity trapped per unit grown: a crystal, and the cooling rate (° a second) squared
    maxS: 50
  };
  const crashN = rate => clamp(2 + 12 * Math.pow(Math.max(0, rate), 1.3), 2, 40);
  function crystStep(c, dt, bath) {
    const T0 = c.T;
    c.T += -CRYST.k * (c.T - bath) * dt;
    const rate = Math.max(0, (T0 - c.T) / dt);
    c.rate = c.rate == null ? rate : c.rate + (rate - c.rate) * Math.min(1, dt * 2);
    const ex = 1 - c.m - CRYST.sol(c.T); // dissolved - what it can hold
    if (ex > CRYST.crash && c.N < crashN(c.rate)) {
      c.N = Math.max(c.N, Math.round(crashN(c.rate)));
      c.crashed = (c.crashed || 0) + 1;
    }
    if (c.N > 0 && ex > 0) {
      const d = Math.min(ex, CRYST.grow * ex * Math.sqrt(c.N) * dt);
      c.m += d;
      c.dirt += d * Math.min(0.9, CRYST.imp[0] * c.N + CRYST.imp[1] * c.rate * c.rate);
    } else if (c.N > 0 && ex < -0.02 && c.m > 0) {
      // too warm: the crystals start to go back in
      const d = Math.min(c.m, 0.1 * -ex * dt);
      c.dirt *= 1 - d / c.m;
      c.m -= d;
    }
  }
  function crystSeed(c) {
    if (c.seeds <= 0) return 'none';
    c.seeds--;
    if (1 - c.m - CRYST.sol(c.T) < 0) return 'dissolved';
    if (!c.N) c.N = 2;
    return 'took';
  }
  function crystScore(c) {
    const yld = c.m,
      pure = c.m > 0 ? clamp(1 - c.dirt / c.m, 0, 1) : 0;
    return { score: Math.round(clamp((yld * pure * pure - 0.3) / 0.47, 0, 1) * 100), yld, pure };
  }

  // ── the screen ──
  let root = null,
    cv = null,
    cx = null,
    raf = 0,
    S = null; // the brew under way

  const $ = id => document.getElementById(id);
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function build() {
    if (root) return;
    root = document.createElement('div');
    root.id = 'lab-screen';
    root.innerHTML = `
      <div class="lb-top"><b>The Laboratory bench</b><span id="lb-step"></span><button id="lb-x" type="button">✕ Abandon</button></div>
      <div class="lb-main"><canvas id="lb-c"></canvas><div id="lb-note"></div></div>
      <div class="lb-say"><img id="lb-face" alt=""><p id="lb-said"></p></div>
      <div id="lb-ctl"></div>`;
    document.body.appendChild(root);
    cv = $('lb-c');
    cx = cv.getContext('2d');
    $('lb-x').onclick = () => {
      if (!S || S.stage === 'result') return close();
      if (S.abandon) return finish(true);
      S.abandon = true;
      say(
        S.o.unweave
          ? '"Leave it? It\'ll only settle back into a muddle. Nothing lost; we can try again." Tap ✕ again.'
          : '"Abandon it? It\'ll be a muddle, then: I can unweave it for you, but the time\'s gone." Tap ✕ again.'
      );
    };
    new ResizeObserver(fit).observe(cv);
  }
  function fit() {
    const r = cv.getBoundingClientRect(),
      dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S && ((S.W = r.width), (S.H = r.height));
  }
  function say(t) {
    $('lb-said').innerHTML = esc(t);
  }
  function note(h) {
    $('lb-note').innerHTML = h || '';
    $('lb-note').hidden = !h;
  }
  function ctl(h) {
    $('lb-ctl').innerHTML = h;
  }
  function step(t) {
    $('lb-step').textContent = t;
  }

  function brew(api, o) {
    build();
    root.hidden = false;
    document.body.classList.add('lab-on');
    const diff = (api.diff && api.diff()) || 'normal',
      veq0 = lerp(T.veq[0], T.veq[1], Math.random()),
      Ca = Math.round(((T.Cb * veq0) / T.V0) * 1000) / 1000, // the liquor's strength, as assayed (3 places)
      veq = (Ca * T.V0) / T.Cb,
      lo = Math.max(1, Math.floor(veq - 0.5 - Math.random() * 2));
    S = {
      api,
      o,
      diff,
      F: o.name || 'Fizzwick',
      elem: o.elem,
      stage: 'intro',
      plan: o.plan || (o.unweave ? ['crystal'] : planOf(o)),
      si: -1, // the station under way, an index into plan
      cur: null,
      scores: {},
      rows: {},
      W: 0,
      H: 0,
      t0: performance.now(),
      // titration
      Ca,
      veq,
      range: [lo, lo + 3],
      v: 0, // the burette reading: all the lime water let out
      local: 0, // of it, not yet mixed in
      pouring: false,
      dripping: 0,
      swirlUntil: 0,
      drops: [],
      // distillation
      T: D.room,
      flame: 0,
      pot: { heads: D.heads.n, heart: D.heart.n, tails: D.tails.n },
      kept: { heads: 0, heart: 0, tails: 0 },
      slops: { heads: 0, heart: 0, tails: 0 },
      into: 'slops',
      froth: 0,
      soot: 0,
      outUntil: 0,
      ds: 0,
      tailsS: 0,
      mishaps: 0,
      prompted: {},
      falling: []
    };
    $('lb-face').src = o.face || '';
    $('lb-face').hidden = !o.face;
    fit();
    intro();
    cancelAnimationFrame(raf);
    let last = performance.now();
    const loop = now => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!S) return;
      update(dt, now);
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return new Promise(res => (S.done = res));
  }

  function intro() {
    const sp = S.o.spillName || 'spill';
    if (S.o.unweave) return unweaveIntro(sp);
    step('Recipe');
    note('');
    const names = S.plan.map(k => STATION_NAME[k].replace(/^The /, 'the ')),
      list = names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
    say(
      `"The recipe!" ${S.F} slaps a card on the bench. "Two pieces of ${sp}${S.o.herb ? ' and a bunch of ' + S.o.herb.name.toLowerCase() : ''}. Three stations: ${list}. Every chemist in Albra does it this way; most of them just don't know it's magic."`
    );
    const rem = brewsRemedy(S.elem),
      elx = S.o.elixir,
      steps =
        '<ol>' +
        S.plan
          .map(
            k =>
              `<li><b>${STATION_NAME[k]}.</b> ${
                k === 'titrate'
                  ? `Titrate the liquor to neutral with lime water: red-leaf turns <span class="lb-sw" style="background:${rgb(leafColour(7))}"></span> violet.`
                  : esc(STATION_HOW[k])
              }</li>`
          )
          .join('') +
        '</ol>';
    ctl(
      (elx
        ? `<div class="lb-card"><b>${esc(elx.name)}</b><p>${esc(elx.text)}</p>${steps}<small>A Greater brew fills two bottles; a good or a Lesser one, one; a poor one is a muddle.</small></div>`
        : `<div class="lb-card"><b>${rem ? 'Remedy' : 'Healing draught'}</b>${rem ? `<p>${esc(sp[0].toUpperCase() + sp.slice(1))} brews a remedy: it mends slowly, over hours, not in a fight.</p>` : ''}${steps}<small>Your aim makes the grade: Greater, ${rem ? 'Remedy' : 'Healing'}, Lesser, or a muddle.</small></div>`) +
        `<button class="ex-btn lb-go" id="lb-go" type="button">Begin: ${STATION_NAME[S.plan[0]].toLowerCase()}</button>`
    );
    $('lb-go').onclick = nextStation;
  }

  function unweaveIntro(sp) {
    step('Unweaving a muddle');
    note('');
    say(
      `"It's all still in there," ${S.F} says, tipping the muddle into a flask, "${sp} and the rest of it, tangled together. Heat it and the whole lot dissolves. Then we crystallise: the quintessence comes out of the liquor first, and clean, if you let it. Crash it out and it drags the muck with it, and we're back where we started."`
    );
    ctl(
      `<div class="lb-card"><b>Unweave the muddle</b><ol><li><b>${STATION_NAME.crystal}.</b> ${esc(STATION_HOW.crystal)} Seed it as it saturates, then finish on ice.</li></ol><small>Good crystals give you back the ${esc(sp)}; a poor batch settles back into a muddle, and you can try again.</small></div>` +
        `<button class="ex-btn lb-go" id="lb-go" type="button">Dissolve it</button>`
    );
    $('lb-go').onclick = nextStation;
  }

  // ── the stations, in the recipe's order ──
  const STARTS = {},
    UPDATES = {},
    DRAWS = {};
  function nextStation() {
    S.si++;
    if (S.si >= S.plan.length) return finish(false);
    S.cur = S.plan[S.si];
    STARTS[S.cur]();
  }
  // a station's done: its score, its line in the result table, Fizzwick's verdict, and on to the next
  function stationDone(k, score, row, line) {
    S.scores[k] = score;
    S.rows[k] = row;
    S.stage = 'between';
    say(line + ` (${STATION_NAME[k]}: ${score})`);
    const nx = S.plan[S.si + 1];
    ctl(
      `<button class="ex-btn lb-go" id="lb-go" type="button">${nx ? 'On to ' + STATION_NAME[nx].replace(/^The /, 'the ') : "See what you've made"}</button>`
    );
    $('lb-go').onclick = nextStation;
  }
  const stepName = () => S.si + 1 + ' · ' + STATION_NAME[S.cur];

  STARTS.titrate = () => startTitration();
  STARTS.distil = () => startDistil();

  // ── titration ──
  function startTitration() {
    S.stage = 'titrate';
    S.tStart = performance.now();
    step(stepName());
    const hint =
      S.diff === 'hard'
        ? `"The liquor assays at <b>${S.Ca.toFixed(3)} mol/L</b>, ${T.V0} mL of it, and the lime water's <b>${T.Cb.toFixed(3)}</b>. You can work out the endpoint yourself, can't you?"`
        : `"It'll want somewhere between <b>${S.range[0]}</b> and <b>${S.range[1]} mL</b>. Pour to the low end, then drop by drop."`;
    say(
      `"Lime water in the burette. Red-leaf in the flask: see how red it is? That's the sharpness. Let lime water in until it turns violet and stays violet. A drop or two past and it goes blue; more, and it's green and soapy." ` +
        hint.replace(/<\/?b>/g, '')
    );
    note(
      `<b>Liquor</b> ${T.V0.toFixed(1)} mL` +
        (S.diff === 'hard' ? ` · ${S.Ca.toFixed(3)} mol/L` : '') +
        `<br><b>Lime water</b> ${T.Cb.toFixed(3)} mol/L<br><b>Burette</b> <span id="lb-read">0.00</span> mL` +
        (S.diff === 'hard'
          ? '<br><small>Endpoint: C₁V₁ = C₂V₂</small>'
          : `<br><small>Expect ${S.range[0]}–${S.range[1]} mL</small>`)
    );
    ctl(
      `<button class="ex-btn lb-hold" id="lb-pour" type="button">Hold to pour</button>` +
        `<button class="ex-btn lb-hold" id="lb-drop" type="button">One drop</button>` +
        `<button class="ex-btn" id="lb-swirl" type="button">Swirl</button>` +
        `<button class="ex-btn lb-go" id="lb-end" type="button">That's the endpoint</button>`
    );
    holdBtn($('lb-pour'), on => (S.pouring = on));
    holdBtn($('lb-drop'), on => {
      if (on) {
        addDrop();
        S.dripping = performance.now() + 420; // a held button starts dripping after a moment
      } else S.dripping = 0;
    });
    $('lb-swirl').onclick = swirl;
    $('lb-end').onclick = endTitration;
  }
  function holdBtn(b, fn) {
    const up = () => fn(false);
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      fn(true);
      try {
        b.setPointerCapture(e.pointerId);
      } catch (x) {}
    });
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
  }
  function addDrop() {
    S.v += T.drop;
    S.local += T.drop;
    S.drops.push({ y: 0, t: performance.now() });
  }
  function swirl() {
    if (S.stage !== 'titrate') return;
    S.swirlUntil = performance.now() + T.swirlMs;
  }
  function endTitration() {
    S.pouring = false;
    S.dripping = 0;
    const sc = titrationScore(S.v, S.veq),
      off = (S.v - S.veq) / T.drop,
      pH = pHAt(S.Ca, S.v);
    S.tScore = sc;
    S.tOff = off;
    S.tpH = pH;
    let line;
    if (Math.abs(off) <= 1)
      line = `"Violet! Spot on, to the drop. Lovely." ${S.F} makes a mark on the slate.`;
    else if (off < 0 && sc > 0)
      line = `"A shade sharp: ${Math.round(-off)} drops short. It'll bite a little."`;
    else if (off > 0 && sc > 0) line = `"Over by ${Math.round(off)} drops: a little soapy. Drinkable."`;
    else if (off < 0) line = `"That's still sharp as a tack. You stopped far too soon."`;
    else line = `"Green as a frog. That's well over: it'll taste of soap and do nobody any good."`;
    stationDone(
      'titrate',
      sc,
      `${Math.abs(off) <= 1 ? 'to the drop' : Math.round(Math.abs(off)) + ' drops ' + (off < 0 ? 'short' : 'over')} (pH ${pH.toFixed(1)})`,
      line
    );
  }
  function updTitrate(dt, now) {
    if (S.pouring) {
      const add = T.pour * dt;
      S.v += add;
      S.local += add;
      if (Math.random() < dt * 30) S.drops.push({ y: 0, t: now, stream: true });
    }
    if (S.dripping && now >= S.dripping) {
      addDrop();
      S.dripping = now + T.dripMs;
    }
    const tau = now < S.swirlUntil ? T.swirlTau : T.mixTau;
    S.local *= Math.exp(-dt / tau);
    if (S.local < 1e-5) S.local = 0;
    const r = $('lb-read');
    if (r) r.textContent = S.v.toFixed(2);
    if (S.v > 49.5) {
      S.pouring = false;
      S.v = Math.min(S.v, 50);
    }
    // a nudge if it's been a while
    if (!S.prompted.slow && now - S.tStart > 70000) {
      S.prompted.slow = true;
      say(`"Take your time," ${S.F} says, not meaning it. "Only it'll be dinner soon."`);
    }
  }

  // ── 2. distillation ──
  function startDistil() {
    S.stage = 'distil';
    S.dStart = performance.now();
    step(stepName());
    const ease = S.diff === 'easy';
    say(
      `"Into the alembic. Three things come over, one after another: the heads first, at about ${D.heads.bp}°, then the heart at ${D.heart.bp}°, then the tails at ${D.tails.bp}°. Watch the thermometer: it climbs, then holds while a fraction boils, then climbs again. Keep the heart; slop the rest. Gently does it: a fierce flame smears them together, and a fiercer one boils over."` +
        (ease ? ' "I\'ll tell you when to switch."' : '')
    );
    note('');
    ctl(
      `<div class="lb-flame"><span>Flame</span><input type="range" id="lb-fl" min="0" max="100" step="1" value="0" aria-label="Flame"><b id="lb-flv">Out</b></div>` +
        `<button class="ex-btn lb-recv" id="lb-recv" type="button"></button>` +
        `<button class="ex-btn" id="lb-douse" type="button">Douse the flame</button>`
    );
    $('lb-fl').oninput = e => setFlame(+e.target.value / 100);
    $('lb-recv').onclick = () => {
      S.into = S.into === 'slops' ? 'kept' : 'slops';
      recvLabel();
    };
    $('lb-douse').onclick = endDistil;
    recvLabel();
  }
  function setFlame(f) {
    S.flame = f;
    const fl = $('lb-fl');
    if (fl && Math.abs(+fl.value - f * 100) > 0.5) fl.value = Math.round(f * 100);
    if (fl) fl.style.setProperty('--fill', f * 100 + '%');
    const v = $('lb-flv');
    if (v) v.textContent = f <= 0 ? 'Out' : f < 0.35 ? 'Low' : f < 0.7 ? 'Steady' : 'Fierce';
  }
  function recvLabel() {
    const b = $('lb-recv');
    if (!b) return;
    b.textContent =
      S.into === 'kept'
        ? '⚗ Collecting the draught: switch to slops'
        : '🗑 Collecting slops: switch to the draught';
    b.classList.toggle('on', S.into === 'kept');
  }
  const ORDER = ['heads', 'heart', 'tails'];
  function boiling() {
    for (const k of ORDER) if (S.pot[k] > 0.05) return k;
    return 'tails';
  }
  function updDistil(dt, now) {
    S.ds += dt;
    const out = now < S.outUntil,
      f = out ? 0 : S.flame,
      c = boiling(),
      bp = D[c].bp,
      Teq = D.room + f * D.reach;
    let rate = 0;
    if (S.T < bp - 0.05 || Teq <= bp) {
      // heating (or cooling, with too little flame): towards Teq, but no further than the boiling point
      S.T += ((Teq - S.T) / D.tau) * dt;
      if (S.T > bp) S.T = bp;
    } else {
      // boiling: it holds a hair over the boiling point, and the spare heat boils the fraction off
      // and as the fraction runs low the next one's vapour lifts it: the climb that tells you to switch
      const over = Teq - bp,
        nx = ORDER[ORDER.indexOf(c) + 1],
        left = S.pot[c] / D[c].n;
      rate = Math.min(D.maxRate, over * D.rate);
      S.T = bp + Math.min(2.5, over * 0.08) + (nx ? (D[nx].bp - bp) * 0.6 * Math.pow(1 - left, 6) : 0);
    }
    if (rate > 0) {
      const i = ORDER.indexOf(c),
        nx = ORDER[i + 1],
        left = S.pot[c] / D[c].n,
        x = nx ? clamp(D.smear0 + D.smearRate * rate + 0.3 * Math.pow(1 - left, 6), 0, 0.6) : 0,
        take = rate * dt,
        a = Math.min(S.pot[c], take * (1 - x)),
        b = nx ? Math.min(S.pot[nx], take * x) : 0,
        r = S.into === 'kept' ? S.kept : S.slops;
      S.pot[c] -= a;
      r[c] += a;
      if (nx) {
        S.pot[nx] -= b;
        r[nx] += b;
      }
      // what's dripping: mostly this fraction
      if (Math.random() < dt * (4 + rate * 10)) S.falling.push({ y: 0, k: Math.random() < x ? nx : c });
    }
    // froth: a fierce flame under a boiling pot froths it up; at the top it boils over
    const frothAt = S.diff === 'hard' ? D.frothAt - 0.06 : D.frothAt;
    if (rate > 0 && f > frothAt) S.froth += (D.froth + (f - frothAt) * 2) * dt;
    else S.froth = Math.max(0, S.froth - dt * 0.25);
    if (S.froth >= 1) boilOver(now);
    S.soot = Math.max(0, S.soot - dt * 0.08);
    // in the tails: Fizzwick ends it if you don't
    if (S.pot.heads < 0.05 && S.pot.heart < D.heart.n * 0.03) {
      S.tailsS += dt;
      if (!S.prompted.tails && S.diff === 'easy') {
        S.prompted.tails = true;
        say(`"The heart's all over. What's left is tails: cloudy, see? Slops. Douse it when you're ready."`);
      }
      if (S.tailsS > D.tailsEnd) return endDistil();
    }
    if (S.ds > D.maxS) return endDistil();
    // boiling but barely: a nudge
    if (rate > 0 && rate < 0.15) {
      S.slowS = (S.slowS || 0) + dt;
      if (S.slowS > 8 && !S.prompted.slowBoil) {
        S.prompted.slowBoil = true;
        say(`"It's barely simmering. A touch more flame, or we'll be here till Michaelmas."`);
      }
    }
    // Easy: he tells you when to switch
    if (S.diff === 'easy') {
      if (c === 'heart' && S.T > D.heart.bp - 2 && !S.prompted.keep) {
        S.prompted.keep = true;
        say(`"There! It's holding at ${D.heart.bp}°: that's the heart. Switch to the draught!"`);
      }
      if (c === 'tails' && S.pot.heart < 0.05 && !S.prompted.slop) {
        S.prompted.slop = true;
        say(`"It's climbing again: the heart's done. Back to the slops!"`);
      }
    } else if (!S.prompted.heads && c === 'heart' && S.slops.heads + S.kept.heads > D.heads.n * 0.5) {
      S.prompted.heads = true;
      say(`"Heads coming over: sharp-smelling stuff. You'll know the heart by its colour."`);
    }
  }
  function boilOver(now) {
    S.froth = 0;
    S.mishaps++;
    S.soot = 1;
    S.outUntil = now + 2200;
    setFlame(0);
    // the pot spits into whatever receiver is under the spout
    const r = S.into === 'kept' ? S.kept : S.slops,
      spill = Math.min(3, S.pot.tails);
    S.pot.tails -= spill;
    r.tails += spill;
    const hp = S.api.hp ? S.api.hp() : 0,
      dmg = Math.max(1, Math.round((S.api.maxHp ? S.api.maxHp() : 40) * 0.04));
    if (hp > 1 && S.api.hurt) S.api.hurt(dmg);
    say(
      [
        `WHOOMPH. The alembic boils over in a gout of steam and you snatch the flame away. ${S.F}'s eyebrows are slightly shorter. "Gently, I said! Gently!"`,
        `It spits and foams over the top; a splash scalds your wrist. ${S.F} wipes soot off his spectacles, delighted. "Ha! That's chemistry. Lower flame."`,
        `A geyser of foam hits the ceiling. ${S.F} doesn't even look up. "Third one this week. Gentler!"`
      ][(S.mishaps - 1) % 3] + ` (−${dmg} HP)`
    );
  }
  function endDistil() {
    if (S.stage !== 'distil') return;
    S.stage = 'done';
    setFlame(0);
    const d = distilScore(S.kept);
    S.dScore = d.score;
    S.dYield = d.yld;
    S.dPure = d.pure;
    stationDone(
      'distil',
      d.score,
      `${Math.round(d.yld * 100)}% of the heart, ${Math.round(d.pure * 100)}% pure${S.mishaps ? `, ${S.mishaps} boil-over${S.mishaps > 1 ? 's' : ''}` : ''}`,
      d.score >= 80
        ? `"A clean heart, and most of it," ${S.F} says, sniffing the receiver. "Lovely."`
        : d.score >= 40
          ? `"Some tails in it, or some heart in the slops," ${S.F} says. "It'll do."`
          : `"That's mostly slops," ${S.F} says, peering in. "Watch the thermometer: it holds, then climbs."`
    );
  }

  // ── the flame assay ──
  const cap = e => e[0].toUpperCase() + e.slice(1);
  const flameOf = e => hex(FLAME[e][1]);
  function scald() {
    const hp = S.api.hp ? S.api.hp() : 0,
      dmg = Math.max(1, Math.round((S.api.maxHp ? S.api.maxHp() : 40) * 0.04));
    if (hp > 1 && S.api.hurt) S.api.hurt(dmg);
    return dmg;
  }
  function assayChart() {
    const own = FLAME[S.elem];
    if (S.diff === 'easy')
      return `<b>Pure ${cap(S.elem)} spill</b><br><span class="lb-sw" style="background:${own[1]}"></span> ${own[2]} (${own[0]})<br><small>Any other colour is a cut.</small>`;
    return (
      '<b>Flame chart</b><br>' +
      Object.keys(FLAME)
        .map(
          e =>
            `${S.diff === 'hard' ? '' : `<span class="lb-sw" style="background:${FLAME[e][1]}"></span> `}${cap(e)}: ${FLAME[e][2]}`
        )
        .join('<br>')
    );
  }
  STARTS.assay = () => {
    S.stage = 'assay';
    S.as = {
      grains: assayGrains(S.elem),
      i: -1,
      marks: [],
      lit: false,
      left: 0,
      flickUntil: 0,
      nextFlick: 0
    };
    step(stepName());
    const own = FLAME[S.elem];
    say(
      `"First, is it clean? Gleaners cut their spill with whatever's cheaper. Every salt colours a flame its own way: pure ${S.elem} spill carries ${own[0]}, and burns ${own[2]}. A grain that's been cut flickers now and then with the other one's colour.` +
        (S.diff === 'easy'
          ? ` Three grains: pure, or cut? Watch closely."`
          : ` Three grains. Pure, or cut, and with what? ${S.diff === 'hard' ? "You'll know your colours, I hope." : "The chart's on the wall."}"`)
    );
    note(assayChart());
    ctl(`<button class="ex-btn lb-go" id="lb-dip" type="button">Hold the first grain in the flame</button>`);
    $('lb-dip').onclick = dipGrain;
  };
  function dipGrain() {
    const a = S.as;
    a.i++;
    a.lit = true;
    a.left = ASSAY.burn[S.diff] || ASSAY.burn.normal;
    a.nextFlick = performance.now() + 300 + Math.random() * 900;
    a.flickUntil = 0;
    a.out = false;
    const g = a.grains[a.i];
    say(`Grain ${a.i + 1} of ${ASSAY.grains}: it catches with a hiss. Watch the flame…`);
    const sw = e =>
      S.diff === 'hard' ? '' : `<span class="lb-sw" style="background:${FLAME[e][1]}"></span> `;
    ctl(
      `<button class="ex-btn" data-say="pure" type="button">Pure</button>` +
        (S.diff === 'easy'
          ? `<button class="ex-btn" data-say="cut" type="button">Cut</button>`
          : g.offer
              .map(
                e => `<button class="ex-btn" data-say="${e}" type="button">${sw(e)}Cut: ${cap(e)}</button>`
              )
              .join(''))
    );
    for (const b of $('lb-ctl').querySelectorAll('[data-say]')) b.onclick = () => answerGrain(b.dataset.say);
  }
  function answerGrain(said) {
    const a = S.as,
      g = a.grains[a.i],
      m = assayMark(g, said);
    a.marks.push(m);
    a.lit = false;
    const truth = g.cut ? `cut with ${g.cut} spill (${FLAME[g.cut][0]}, ${FLAME[g.cut][2]})` : 'pure';
    say(
      m === 1
        ? `"${g.cut ? 'Cut, yes: ' + FLAME[g.cut][2] + ' in it. ' + cap(g.cut) + ' spill.' : 'Pure as a bell.'} Well spotted."`
        : m > 0
          ? `"Cut, yes, but that was ${g.cut} spill: ${FLAME[g.cut][2]}, not ${FLAME[said] ? FLAME[said][2] : said}."`
          : `"No: that grain was ${truth}."`
    );
    if (a.i + 1 < ASSAY.grains) {
      ctl(`<button class="ex-btn lb-go" id="lb-dip" type="button">The next grain</button>`);
      $('lb-dip').onclick = dipGrain;
      return;
    }
    const sc = Math.round((a.marks.reduce((x, y) => x + y, 0) / a.marks.length) * 100),
      right = a.marks.filter(x => x === 1).length;
    stationDone(
      'assay',
      sc,
      `${right} of ${ASSAY.grains} grains read right`,
      sc >= 99
        ? `"All three! You've a chemist's eye," ${S.F} says. "We'll pick the cut grains out."`
        : sc >= 60
          ? `"Near enough. I'll pick out the worst of it."`
          : `"Hm. Some of that's going in, cut or not. We'll see."`
    );
  }
  UPDATES.assay = (dt, now) => {
    const a = S.as;
    if (!a.lit) return;
    a.left -= dt;
    const g = a.grains[a.i];
    if (g.cut && now >= a.nextFlick && a.left > 0) {
      const [rate, ms] = ASSAY.flick[S.diff] || ASSAY.flick.normal;
      a.flickUntil = now + ms * (0.7 + Math.random() * 0.6);
      a.nextFlick = a.flickUntil - Math.log(1 - Math.random()) * (1000 / rate);
    }
    if (a.left <= 0 && !a.out) {
      a.out = true;
      say(`It's burnt away. Pure, or cut?`);
    }
  };
  DRAWS.assay = (W, H, now, elCol) => {
    const a = S.as,
      s = Math.min(W / 460, H / 460),
      yb = benchY(H),
      x = W / 2,
      lw = 46 * s,
      lh = 54 * s,
      fy = yb - lh; // the wick
    sigil(x, yb + 3, lw * 2.4, now, elCol, 0.08);
    // a brass spirit lamp
    cx.fillStyle = brass(x - lw, 0, x + lw, 0);
    cx.beginPath();
    cx.moveTo(x - lw * 0.9, yb);
    cx.quadraticCurveTo(x - lw * 1.1, yb - lh * 0.6, x - lw * 0.3, fy + 10 * s);
    cx.lineTo(x + lw * 0.3, fy + 10 * s);
    cx.quadraticCurveTo(x + lw * 1.1, yb - lh * 0.6, x + lw * 0.9, yb);
    cx.closePath();
    cx.fill();
    cx.fillRect(x - 6 * s, fy, 12 * s, 12 * s);
    // the flame: pale blue, or the grain's colour while it burns, flickering the cut's
    const g = a && a.i >= 0 ? a.grains[a.i] : null,
      burning = a && a.lit && a.left > 0,
      col = burning ? (g.cut && now < a.flickUntil ? flameOf(g.cut) : flameOf(S.elem)) : [150, 190, 255],
      fh = (burning ? 120 : 70) * s * (1 + 0.06 * Math.sin(now / 70) + 0.04 * Math.sin(now / 23)),
      fw = (burning ? 26 : 16) * s;
    liquorGlow(x, fy - fh * 0.4, fh * 1.3, col, burning ? 0.5 : 0.25);
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    const fg = cx.createRadialGradient(x, fy - fh * 0.25, 1, x, fy - fh * 0.4, fh * 0.8);
    fg.addColorStop(0, 'rgba(255,255,255,0.9)');
    fg.addColorStop(0.35, rgb(col, 0.85));
    fg.addColorStop(1, rgb(col, 0));
    cx.fillStyle = fg;
    cx.beginPath();
    const sway = Math.sin(now / 160) * 4 * s;
    cx.moveTo(x - fw, fy);
    cx.bezierCurveTo(x - fw * 1.2, fy - fh * 0.5, x + sway - fw * 0.3, fy - fh * 0.8, x + sway, fy - fh);
    cx.bezierCurveTo(x + sway + fw * 0.3, fy - fh * 0.8, x + fw * 1.2, fy - fh * 0.5, x + fw, fy);
    cx.closePath();
    cx.fill();
    cx.restore();
    // the wire loop with the grain on it
    if (a && a.lit) {
      const gx = x + 4 * s,
        gy = fy - fh * 0.35;
      cx.strokeStyle = '#d8d8e0';
      cx.lineWidth = 2;
      cx.beginPath();
      cx.moveTo(W * 0.92, H * 0.18);
      cx.lineTo(gx + 6 * s, gy);
      cx.stroke();
      cx.fillStyle = a.left > 0 ? rgb(elCol, 0.9) : 'rgba(60,50,50,0.9)';
      cx.beginPath();
      cx.arc(gx, gy, 5 * s, 0, Math.PI * 2);
      cx.fill();
    }
    // the dish of grains still to test, and the marks so far
    const left = a ? ASSAY.grains - a.i - 1 - (a.lit ? 0 : 0) : ASSAY.grains;
    cx.fillStyle = '#3a3040';
    cx.beginPath();
    cx.ellipse(W * 0.2, yb - 4 * s, 34 * s, 9 * s, 0, 0, Math.PI * 2);
    cx.fill();
    for (let i = 0; i < Math.max(0, Math.min(ASSAY.grains, left)); i++) {
      cx.fillStyle = rgb(elCol, 0.95);
      cx.beginPath();
      cx.arc(W * 0.2 + (i - 1) * 14 * s, yb - 8 * s, 5 * s, 0, Math.PI * 2);
      cx.fill();
    }
    if (a)
      for (let i = 0; i < ASSAY.grains; i++) {
        const m = a.marks[i],
          mx = W / 2 + (i - 1) * 34 * s,
          my = H * 0.08;
        cx.strokeStyle = 'rgba(240,225,190,0.6)';
        cx.lineWidth = 1.5;
        cx.strokeRect(mx - 12 * s, my - 12 * s, 24 * s, 24 * s);
        if (m != null) {
          cx.fillStyle = m === 1 ? '#8aff9a' : m > 0 ? '#ffd860' : '#ff6a6a';
          cx.font = `bold ${Math.round(18 * s)}px Georgia, serif`;
          cx.textAlign = 'center';
          cx.fillText(m === 1 ? '✓' : m > 0 ? '½' : '✗', mx, my + 6 * s);
        }
      }
  };

  // ── the balance ──
  function greedyWeights(t) {
    const box = WEIGH.weights.slice(),
      out = [];
    let r = t;
    for (const w of box)
      if (w <= r + 1e-9) {
        out.push(w);
        r -= w;
      }
    return out;
  }
  const panSum = () => S.wg.pan.reduce((a, b) => a + b, 0);
  const grams = g => (Math.round(g * 10) / 10).toString().replace(/\.0$/, '') + ' g';
  STARTS.weigh = () => {
    S.stage = 'weigh';
    const herb = (S.o.herb && S.o.herb.key) || HERBS[S.elem] || 'feverfew',
      [a, b] = WEIGH.ratio[herb],
      list = WEIGH.spill[herb],
      spill = list[Math.floor(Math.random() * list.length)],
      target = (spill * a) / b;
    S.wg = {
      herb,
      a,
      b,
      spill,
      target,
      g: 0,
      pan: S.diff === 'easy' ? greedyWeights(target) : [],
      ang: 0,
      av: 0,
      adding: false
    };
    step(stepName());
    const H = cap(herb);
    say(
      `"${H} tempers it: it goes ${a} part${a > 1 ? 's' : ''} of ${herb} to ${b} of spill, by weight. Here's ${spill} grams of spill, weighed out.` +
        (S.diff === 'easy'
          ? ` I've put the brass weights on for you: ${grams(target)}. Add ${herb} till the beam lies level."`
          : S.diff === 'normal'
            ? ` That's ${grams(target)} of ${herb}. Put the weights on, then add ${herb} till the beam lies level."`
            : ` Work out how much ${herb} that wants, put the weights on, and weigh it."`)
    );
    weighNote();
    weighCtl();
  };
  function weighNote() {
    const w = S.wg;
    note(
      `<b>Spill</b> ${w.spill} g<br><b>${cap(w.herb)} : spill</b> ${w.a} : ${w.b}` +
        (S.diff === 'hard' ? '' : `<br><b>Wanted</b> ${grams(w.target)}`) +
        `<br><b>Weights on</b> ${grams(panSum())}`
    );
  }
  function weighCtl() {
    const w = S.wg,
      left = WEIGH.weights.slice();
    for (const p of w.pan) left.splice(left.indexOf(p), 1);
    ctl(
      (S.diff === 'easy'
        ? ''
        : left
            .map((g, i) => `<button class="ex-btn lb-wt" data-w="${g}" type="button">+${grams(g)}</button>`)
            .join('') +
          `<button class="ex-btn" id="lb-clear" type="button">Weights off</button><span class="lb-brk"></span>`) +
        `<button class="ex-btn lb-hold" id="lb-add" type="button">Hold to add ${w.herb}</button>` +
        `<button class="ex-btn" id="lb-pinch" type="button">A pinch</button>` +
        `<button class="ex-btn" id="lb-less" type="button">A pinch out</button>` +
        `<button class="ex-btn lb-go" id="lb-wdone" type="button">Weighed out</button>`
    );
    for (const b of $('lb-ctl').querySelectorAll('[data-w]'))
      b.onclick = () => {
        w.pan.push(+b.dataset.w);
        w.pan.sort((x, y) => y - x);
        weighNote();
        weighCtl();
      };
    if ($('lb-clear'))
      $('lb-clear').onclick = () => {
        w.pan = [];
        weighNote();
        weighCtl();
      };
    holdBtn($('lb-add'), on => (w.adding = on));
    $('lb-pinch').onclick = () => (w.g += lerp(WEIGH.pinch[0], WEIGH.pinch[1], Math.random()));
    $('lb-less').onclick = () =>
      (w.g = Math.max(0, w.g - lerp(WEIGH.pinch[0], WEIGH.pinch[1], Math.random())));
    $('lb-wdone').onclick = endWeigh;
  }
  function endWeigh() {
    const w = S.wg;
    w.adding = false;
    const sc = weighScore(w.g, w.target),
      off = w.g - w.target;
    stationDone(
      'weigh',
      sc,
      `${grams(w.g)} of ${w.herb} for ${grams(w.target)}`,
      sc >= 95
        ? `"To the grain!" ${S.F} tips the ${w.herb} into the mortar.`
        : sc >= 50
          ? `"A touch ${off > 0 ? 'heavy' : 'light'}: ${grams(Math.abs(off))} out. It'll be a shade ${off > 0 ? 'bitter' : 'sharp'}."`
          : Math.abs(panSum() - w.target) > 0.5
            ? `"You weighed it against ${grams(panSum())}, and it wanted ${grams(w.target)}. That's well out."`
            : `"That beam wasn't level, was it? ${grams(Math.abs(off))} ${off > 0 ? 'over' : 'short'}."`
    );
  }
  UPDATES.weigh = (dt, now) => {
    const w = S.wg;
    if (w.adding) w.g += WEIGH.flow * (0.6 + 0.8 * Math.random()) * dt;
    const tgt = clamp((w.g - panSum()) / WEIGH.full, -1, 1) * 0.3;
    w.av += ((tgt - w.ang) * 40 - w.av * 6) * dt;
    w.ang += w.av * dt;
  };
  DRAWS.weigh = (W, H, now, elCol) => {
    const w = S.wg,
      s = Math.min(W / 460, H / 460),
      yb = benchY(H),
      px = W / 2,
      py = H * 0.22,
      L = Math.min(W * 0.32, 170 * s),
      ang = w ? w.ang : 0,
      herbCol =
        w && w.herb === 'mint'
          ? [110, 200, 120]
          : w && w.herb === 'comfrey'
            ? [90, 150, 90]
            : [200, 220, 110];
    sigil(px, yb + 3, L * 1.1, now, elCol, 0.05);
    // the post and its foot
    cx.fillStyle = brass(px - 8 * s, 0, px + 8 * s, 0);
    cx.fillRect(px - 4 * s, py, 8 * s, yb - py);
    cx.beginPath();
    cx.ellipse(px, yb - 3 * s, 40 * s, 8 * s, 0, 0, Math.PI * 2);
    cx.fill();
    // the scale the needle reads against
    cx.strokeStyle = 'rgba(240,225,190,0.7)';
    cx.lineWidth = 1;
    const nr = 60 * s;
    for (let i = -5; i <= 5; i++) {
      const t = (i / 5) * 0.3,
        x0 = px + Math.sin(t) * nr,
        y0 = py + Math.cos(t) * nr;
      cx.beginPath();
      cx.moveTo(x0, y0);
      cx.lineTo(px + Math.sin(t) * (nr + (i ? 6 : 12) * s), py + Math.cos(t) * (nr + (i ? 6 : 12) * s));
      cx.stroke();
    }
    // the beam
    const ex = Math.cos(ang) * L,
      ey = Math.sin(ang) * L;
    cx.strokeStyle = brass(px - L, py, px + L, py);
    cx.lineWidth = 6 * s;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(px - ex, py - ey);
    cx.lineTo(px + ex, py + ey);
    cx.stroke();
    // the needle, down from the pivot
    cx.strokeStyle = '#ffd860';
    cx.lineWidth = 2.5;
    cx.beginPath();
    cx.moveTo(px, py);
    cx.lineTo(px - Math.sin(ang) * nr * 1.08, py + Math.cos(ang) * nr * 1.08);
    cx.stroke();
    cx.lineCap = 'butt';
    cx.fillStyle = '#f4d88a';
    cx.beginPath();
    cx.arc(px, py, 7 * s, 0, Math.PI * 2);
    cx.fill();
    // the pans on their chains
    const pan = (x, y, fill) => {
      const ph = 90 * s,
        pr = 44 * s;
      cx.strokeStyle = 'rgba(220,200,150,0.8)';
      cx.lineWidth = 1;
      cx.beginPath();
      cx.moveTo(x, y);
      cx.lineTo(x - pr, y + ph);
      cx.moveTo(x, y);
      cx.lineTo(x + pr, y + ph);
      cx.stroke();
      fill(x, y + ph, pr);
      cx.fillStyle = brass(x - pr, 0, x + pr, 0);
      cx.beginPath();
      cx.ellipse(x, y + ph, pr, 9 * s, 0, 0, Math.PI);
      cx.fill();
    };
    pan(px - ex, py - ey, (x, y, pr) => {
      if (!w) return;
      let ox = x - pr * 0.7;
      for (const g of w.pan) {
        const hh = (8 + Math.sqrt(g) * 7) * s,
          ww = (8 + Math.sqrt(g) * 4) * s;
        cx.fillStyle = brass(ox, 0, ox + ww, 0);
        cx.fillRect(ox, y - hh, ww, hh);
        cx.fillStyle = '#5a3c12';
        cx.fillRect(ox + ww * 0.3, y - hh - 4 * s, ww * 0.4, 4 * s);
        ox += ww + 3 * s;
      }
    });
    pan(px + ex, py + ey, (x, y, pr) => {
      if (!w || w.g <= 0) return;
      const r = Math.min(pr * 0.95, (6 + Math.cbrt(w.g) * 11) * s);
      cx.fillStyle = rgb(herbCol);
      cx.beginPath();
      cx.ellipse(x, y, r, r * 0.6, 0, Math.PI, 0);
      cx.fill();
      cx.fillStyle = rgb(herbCol.map(c => c * 0.6));
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI;
        cx.fillRect(x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.4, 3 * s, 2 * s);
      }
    });
    // the spill, weighed out in a dish
    cx.fillStyle = '#3a3040';
    cx.beginPath();
    cx.ellipse(W * 0.14, yb - 4 * s, 30 * s, 8 * s, 0, 0, Math.PI * 2);
    cx.fill();
    liquorGlow(W * 0.14, yb - 10 * s, 30 * s, elCol, 0.35);
    cx.fillStyle = rgb(elCol, 0.95);
    for (let i = 0; i < 5; i++) {
      cx.beginPath();
      cx.arc(W * 0.14 + (i - 2) * 9 * s, yb - 9 * s - (i % 2) * 4 * s, 4 * s, 0, Math.PI * 2);
      cx.fill();
    }
  };

  // ── the water bath ──
  STARTS.heat = () => {
    S.stage = 'heat';
    S.ht = { T: HEAT.start, p: 0, burn: 0, foams: 0, t: 0, bel: false, cold: false, said: {} };
    step(stepName());
    const [lo, hi] = HEAT.band;
    say(
      `"Into the water bath. It only goes when it's warm, and once it's going it warms itself: the hotter it gets, the faster it goes, and the faster it goes, the hotter it gets. Too cool and it dawdles; over ${HEAT.scorch}° it scorches; at ${HEAT.foam}° it foams over the top.` +
        (S.diff === 'hard'
          ? ` Keep it lively and keep it in hand."`
          : ` Keep it between ${lo}° and ${hi}°: bellows to warm it, cold water round the flask to cool it."`)
    );
    note('');
    ctl(
      `<button class="ex-btn lb-hold" id="lb-bel" type="button">Hold: work the bellows</button>` +
        `<button class="ex-btn lb-hold lb-cool" id="lb-cold" type="button">Hold: cold water</button>` +
        `<button class="ex-btn" id="lb-off" type="button">Off the heat</button>`
    );
    holdBtn($('lb-bel'), on => (S.ht.bel = on));
    holdBtn($('lb-cold'), on => (S.ht.cold = on));
    $('lb-off').onclick = endHeat;
  };
  function endHeat() {
    if (S.stage !== 'heat') return;
    const h = S.ht,
      sc = heatScore(h);
    h.bel = h.cold = false;
    stationDone(
      'heat',
      sc,
      `${Math.round(h.p * 100)}% reacted${h.burn > 0.01 ? ', scorched' : ''}${h.foams ? `, ${h.foams} foam-over${h.foams > 1 ? 's' : ''}` : ''}`,
      sc >= 85
        ? `"Gone right through, and not a whiff of scorching," ${S.F} says. "Off it comes."`
        : h.burn > 0.2
          ? `"Smell that? Scorched. It ran away from you: cold water sooner."`
          : `"Not all of it took: it wanted to be warmer for longer."`
    );
  }
  UPDATES.heat = (dt, now) => {
    const h = S.ht;
    h.t += dt;
    const ev = heatStep(h, dt, h.bel, h.cold);
    if (ev === 'foam') {
      const dmg = scald();
      S.soot = 0.6;
      say(
        `It foams up the neck and over in a hot gush; you snatch your hand back. (−${dmg} HP) "Cold water!" ${S.F} cries, far too late.`
      );
    } else if (h.T > HEAT.scorch && !h.said.scorch) {
      h.said.scorch = true;
      say(`"It's catching! Smell that? Cool it, cool it!"`);
    } else if (h.T > HEAT.band[0] + 2 && h.p < 0.5 && !h.said.going) {
      h.said.going = true;
      say(`It starts to fizz and climb on its own. "There it goes," ${S.F} says. "Now don't let it run."`);
    }
    if (h.p >= HEAT.done) {
      h.said.done = true;
      return endHeat();
    }
    if (h.t >= HEAT.maxS) endHeat();
    const b = $('lb-bel');
    if (b) b.classList.toggle('on', h.bel);
  };
  DRAWS.heat = (W, H, now, elCol) => {
    const h = S.ht || { T: HEAT.start, p: 0, bel: false, cold: false },
      s = Math.min(W / 460, H / 460),
      yb = benchY(H),
      x = W * 0.55,
      bw = 80 * s,
      bh = 52 * s,
      bt = yb - 44 * s - bh; // the bath's rim
    sigil(x, yb + 3, bw * 1.5, now, elCol, h.p * 0.2);
    // the brazier, its coals brighter with the bellows
    const glow = 0.4 + (h.bel ? 0.5 : 0) + 0.1 * Math.sin(now / 120);
    cx.fillStyle = '#2a2224';
    cx.beginPath();
    cx.moveTo(x - bw * 0.8, yb - 44 * s);
    cx.lineTo(x + bw * 0.8, yb - 44 * s);
    cx.lineTo(x + bw * 0.5, yb);
    cx.lineTo(x - bw * 0.5, yb);
    cx.closePath();
    cx.fill();
    liquorGlow(x, yb - 40 * s, bw * 0.9, [255, 120, 40], glow * 0.6);
    for (let i = 0; i < 7; i++) {
      cx.fillStyle = `rgba(255,${120 + i * 15},40,${glow})`;
      cx.beginPath();
      cx.arc(x + (i - 3) * 16 * s, yb - 44 * s - (i % 2) * 3 * s, 7 * s, 0, Math.PI * 2);
      cx.fill();
    }
    // the copper bath, water simmering by the temperature
    cx.fillStyle = copper(x - bw, 0, x + bw, 0);
    cx.fillRect(x - bw, bt, bw * 2, bh);
    cx.fillStyle = 'rgba(120,170,210,0.55)';
    cx.fillRect(x - bw + 4 * s, bt + 6 * s, bw * 2 - 8 * s, 6 * s);
    // the flask in it
    const fw = 40 * s,
      fh = 110 * s,
      fyb = bt + bh * 0.8,
      col = [0, 1, 2].map(i => Math.round(lerp([150, 160, 130][i], elCol[i], h.p)));
    flaskPath(x, fyb, fw, fh);
    cx.save();
    cx.clip();
    cx.fillStyle = rgb(col, 0.9);
    cx.fillRect(x - fw, fyb - fh * 0.45, fw * 2, fh * 0.45);
    // bubbles, more and faster as it heats
    const nb = Math.round(clamp((h.T - 40) / 4, 0, 18));
    for (let i = 0; i < nb; i++) {
      const ph = (now / (900 - Math.min(600, h.T * 5)) + i * 0.37) % 1;
      cx.fillStyle = 'rgba(255,255,255,0.5)';
      cx.beginPath();
      cx.arc(x + Math.sin(i * 7.3) * fw * 0.6, fyb - ph * fh * 0.45, (1.5 + (i % 3)) * s, 0, Math.PI * 2);
      cx.fill();
    }
    cx.restore();
    flaskPath(x, fyb, fw, fh);
    glassy(x - fw * 0.6, fyb - fh, fyb);
    liquorGlow(x, fyb - fh * 0.2, fw * 1.6, col, 0.15 + h.p * 0.3);
    // froth climbing the neck when it's near foaming
    if (h.T > 88) {
      const f = clamp((h.T - 88) / 12, 0, 1);
      cx.fillStyle = 'rgba(250,245,235,0.85)';
      for (let i = 0; i < 6; i++) {
        cx.beginPath();
        cx.arc(
          x + (i - 2.5) * 3 * s,
          fyb - fh * (0.45 + f * 0.55) + (i % 2) * 4 * s,
          (4 + f * 3) * s,
          0,
          Math.PI * 2
        );
        cx.fill();
      }
    }
    // steam from the cold water
    if (h.cold) {
      cx.fillStyle = 'rgba(230,240,255,0.25)';
      for (let i = 0; i < 5; i++) {
        const ph = (now / 700 + i / 5) % 1;
        cx.beginPath();
        cx.arc(x - bw * 0.6 + i * bw * 0.3, bt - ph * 50 * s, (6 + ph * 10) * s, 0, Math.PI * 2);
        cx.fill();
      }
    }
    // the thermometer, the bands on Easy (and the scorch on Normal), and how far it's gone
    const bands = [];
    if (S.diff === 'easy') bands.push([HEAT.band[0], HEAT.band[1], 'rgba(255,216,96,0.4)']);
    if (S.diff !== 'hard') bands.push([HEAT.scorch, 100, 'rgba(255,80,60,0.3)']);
    drawThermo(W * 0.06, H * 0.08, 26 * s, H * 0.6, s, { lo: 20, hi: 100, T: h.T, bands });
    if (S.diff !== 'hard') {
      const gx = W * 0.3,
        gy = H * 0.07,
        gw = W * 0.5,
        gh = 10 * s;
      cx.fillStyle = 'rgba(0,0,0,0.45)';
      cx.fillRect(gx, gy, gw, gh);
      cx.fillStyle = rgb(elCol, 0.9);
      cx.fillRect(gx, gy, gw * h.p, gh);
      cx.strokeStyle = 'rgba(240,225,190,0.6)';
      cx.strokeRect(gx, gy, gw, gh);
      cx.fillStyle = 'rgba(240,225,190,0.9)';
      cx.font = `${Math.max(10, 11 * s)}px Cinzel, Georgia, serif`;
      cx.textAlign = 'left';
      cx.fillText('Reacted ' + Math.round(h.p * 100) + '%', gx, gy + gh + 14 * s);
    }
  };

  // ── crystallisation ──
  STARTS.crystal = () => {
    S.stage = 'crystal';
    S.cr = {
      T: CRYST.start,
      m: 0,
      N: 0,
      dirt: 0,
      seeds: CRYST.seeds,
      t: 0,
      slider: 0.15,
      spots: [],
      said: {}
    };
    step(stepName());
    say(
      (S.o.unweave
        ? `"There: all dissolved. Now it's the same as any crystallisation. Hot,`
        : `"Last, we crystallise it. Hot,`) +
        ` the liquor holds the lot; cool, it can't, and out it comes as crystals. Cool it too fast and it crashes out in a snow of tiny ones full of mother liquor: cloudy. A seed crystal dropped in just as it saturates gives it something to grow on; then cool it slowly, and finish on ice for the last of it.` +
        (S.diff === 'easy'
          ? ` It saturates at about 70°: that's when to seed. I've marked it."`
          : S.diff === 'normal'
            ? ` It saturates at about 70°."`
            : ` Watch for the haze: that's it saturating."`) +
        ` (${Math.round(CRYST.maxS)} seconds, then I filter it.)`
    );
    note('');
    ctl(
      `<div class="lb-flame"><span>Bath</span><input type="range" id="lb-bath" min="0" max="100" step="1" value="15" aria-label="Bath: warm sand to ice"><b id="lb-bathv">Ice</b></div>` +
        `<button class="ex-btn" id="lb-seed" type="button"></button>` +
        `<button class="ex-btn lb-go" id="lb-filter" type="button">Filter it off</button>`
    );
    $('lb-bath').oninput = e => setBath(+e.target.value / 100);
    $('lb-seed').onclick = dropSeed;
    $('lb-filter').onclick = endCryst;
    setBath(0.15);
    seedLabel();
  };
  function setBath(f) {
    S.cr.slider = f;
    const v = $('lb-bathv'),
      el = $('lb-bath');
    if (el) el.style.setProperty('--fill', f * 100 + '%');
    if (v) v.textContent = Math.round(lerp(CRYST.bath[0], CRYST.bath[1], f)) + '°';
  }
  function seedLabel() {
    const b = $('lb-seed');
    if (b) {
      b.textContent = `Drop in a seed crystal (${S.cr.seeds})`;
      b.disabled = S.cr.seeds <= 0;
    }
  }
  function dropSeed() {
    const r = crystSeed(S.cr);
    seedLabel();
    if (r === 'dissolved') say(`The seed crystal sinks and melts away. "Too warm yet: it isn't saturated."`);
    else if (r === 'took')
      say(
        S.cr.N > 2
          ? `It's already full of crystals; the seed just joins them.`
          : `The seed catches the light and starts to grow, a facet at a time. "That's it. Now slowly…"`
      );
  }
  function endCryst() {
    if (S.stage !== 'crystal') return;
    const c = S.cr,
      r = crystScore(c);
    stationDone(
      'crystal',
      r.score,
      `${Math.round(r.yld * 100)}% crystallised, ${Math.round(r.pure * 100)}% clear`,
      r.score >= 85
        ? `"Look at those!" ${S.F} holds one up to the candle. "Clear as ice and big as peas."`
        : c.N > 12
          ? `"A snow of little cloudy ones. It crashed out: seed it, and cool it slower."`
          : r.yld < 0.6
            ? `"Most of it's still in the liquor. Colder, at the end: put it on the ice."`
            : `"Fair crystals. A little cloudy."`
    );
  }
  UPDATES.crystal = (dt, now) => {
    const c = S.cr,
      N0 = c.N;
    c.t += dt;
    crystStep(c, dt, lerp(CRYST.bath[0], CRYST.bath[1], c.slider));
    if (c.N > N0 && c.crashed && !c.said.crash && c.N > 2) {
      c.said.crash = true;
      say(`It goes suddenly cloudy: a snow of tiny crystals all at once. "It's crashed out!" ${S.F} winces.`);
    }
    while (c.spots.length < Math.min(40, c.N))
      c.spots.push({ a: Math.random() * Math.PI * 2, r: Math.sqrt(Math.random()), rot: Math.random() * 3 });
    if (c.t >= CRYST.maxS) endCryst();
  };
  DRAWS.crystal = (W, H, now, elCol) => {
    const c = S.cr || { T: CRYST.start, m: 0, N: 0, dirt: 0, slider: 0.15, spots: [] },
      s = Math.min(W / 460, H / 460),
      yb = benchY(H),
      x = W * 0.56,
      dw = 110 * s,
      dy = yb - 40 * s;
    sigil(x, yb + 3, dw * 1.3, now, elCol, 0.08);
    // the bath under it: warm sand to ice
    const f = c.slider,
      sand = [196, 150, 90],
      ice = [190, 220, 240],
      bc = sand.map((v, i) => Math.round(lerp(v, ice[i], f)));
    cx.fillStyle = '#2a2024';
    cx.fillRect(x - dw * 1.15, dy - 6 * s, dw * 2.3, yb - dy + 6 * s);
    cx.fillStyle = rgb(bc);
    cx.fillRect(x - dw * 1.1, dy, dw * 2.2, yb - dy - 4 * s);
    if (f > 0.5)
      for (let i = 0; i < 8; i++) {
        cx.fillStyle = 'rgba(255,255,255,0.6)';
        cx.fillRect(x - dw + i * dw * 0.27, dy + 4 * s + (i % 2) * 8 * s, 12 * s, 10 * s);
      }
    // the dish of liquor: brighter while it still holds a lot; hazy as it saturates
    const ex = 1 - c.m - CRYST.sol(c.T),
      left = clamp(1 - c.m, 0, 1);
    cx.fillStyle = '#d8dde8';
    cx.beginPath();
    cx.ellipse(x, dy, dw, 26 * s, 0, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = rgb(elCol, 0.35 + 0.45 * left);
    cx.beginPath();
    cx.ellipse(x, dy, dw * 0.92, 21 * s, 0, 0, Math.PI * 2);
    cx.fill();
    if (ex > -0.06 && !c.N) {
      cx.fillStyle = `rgba(255,255,255,${clamp((ex + 0.06) * 3, 0, 0.35)})`;
      cx.beginPath();
      cx.ellipse(x, dy, dw * 0.92, 21 * s, 0, 0, Math.PI * 2);
      cx.fill();
    }
    // the crystals, bigger the fewer there are, cloudier the dirtier
    const n = Math.max(1, Math.min(40, c.N)),
      size = c.m > 0 ? Math.sqrt(c.m / n) * 34 * s : 0,
      pure = c.m > 0 ? clamp(1 - c.dirt / c.m, 0, 1) : 1;
    for (let i = 0; i < Math.min(c.spots.length, n); i++) {
      const p = c.spots[i],
        px = x + Math.cos(p.a) * p.r * dw * 0.8,
        py = dy + Math.sin(p.a) * p.r * 17 * s,
        r = Math.max(1.5 * s, size);
      cx.save();
      cx.translate(px, py);
      cx.rotate(p.rot);
      cx.beginPath();
      for (let k = 0; k < 6; k++)
        cx.lineTo(Math.cos((k * Math.PI) / 3) * r, Math.sin((k * Math.PI) / 3) * r * 0.7);
      cx.closePath();
      const k = lerp(0.55, 0.85, pure);
      cx.fillStyle = rgb(
        elCol.map(v => Math.round(v * k)),
        lerp(0.98, 0.8, pure)
      );
      cx.fill();
      cx.strokeStyle = 'rgba(30,20,40,0.7)';
      cx.lineWidth = 2.5;
      cx.stroke();
      cx.strokeStyle = `rgba(255,255,255,${0.45 + 0.5 * pure})`;
      cx.lineWidth = 1.2;
      cx.stroke();
      if (r > 4 * s) {
        cx.fillStyle = `rgba(255,255,255,${0.2 + 0.4 * pure})`;
        cx.beginPath();
        cx.moveTo(-r * 0.5, -r * 0.35);
        cx.lineTo(0, -r * 0.6);
        cx.lineTo(r * 0.1, 0);
        cx.closePath();
        cx.fill();
      }
      cx.restore();
    }
    liquorGlow(x, dy, dw * 0.9, elCol, 0.08);
    const bands = S.diff === 'easy' ? [[68, 72, 'rgba(255,216,96,0.5)']] : [];
    drawThermo(W * 0.06, H * 0.08, 26 * s, H * 0.6, s, { lo: 0, hi: 100, T: c.T, bands });
    // the clock
    const gx = W * 0.3,
      gy = H * 0.07,
      gw = W * 0.5,
      gh = 6 * s;
    cx.fillStyle = 'rgba(0,0,0,0.45)';
    cx.fillRect(gx, gy, gw, gh);
    cx.fillStyle = 'rgba(240,225,190,0.7)';
    cx.fillRect(gx, gy, gw * clamp(1 - (c.t || 0) / CRYST.maxS, 0, 1), gh);
  };

  // ── the result ──
  function finish(abandoned) {
    if (S.o.unweave) return finishUnweave(abandoned);
    const api = S.api,
      done = S.plan.filter(k => S.scores[k] != null),
      sc = done.map(k => S.scores[k]),
      g = abandoned || done.length < S.plan.length ? null : gradeOf(sc),
      rem = brewsRemedy(S.elem),
      elx = S.o.elixir,
      item = !g ? 'muddle_' + S.elem : elx ? elx.id : rem ? REMEDY_OF[g.item] : g.item,
      n = g && elx && g.item === 'potionGreater' ? ELIXIR_GREATER : 1;
    S.stage = 'result';
    api.addItem(item, n);
    api.passTime && api.passTime(BREW_MIN);
    api.save && api.save();
    step('The result');
    note('');
    const sp = S.o.spillName || 'spill',
      rows = !done.length
        ? ''
        : `<table class="lb-res">${done
            .map(
              k =>
                `<tr><td>${cap(STATION_NAME[k].replace(/^The /, ''))}</td><td>${S.rows[k] || ''}</td><td><b>${S.scores[k]}</b></td></tr>`
            )
            .join('')}</table>`;
    let line;
    if (!g)
      line = abandoned
        ? `You scrape the half-made brew into a bottle. It's cloudy and faintly warm. "A muddle," ${S.F} says kindly. "Bring it to me: I can unweave it back into ${sp}."`
        : `The flask clouds over and settles into something the colour of pond water. "A muddle," ${S.F} sighs. "Nothing lost but the afternoon: I can unweave it back into ${sp}. Again?"`;
    else if (elx && n > 1)
      line = `It comes over so clean and strong that ${S.F} has to fetch a second bottle. "Two of them! ${elx.name}, and enough for two fights. I'd sell my hat for hands like that."`;
    else if (elx && g.item === 'potion')
      line = `It settles bright in the bottle. "${elx.name}," ${S.F} says, corking it, "and a good one. Mind you drink it at the right moment."`;
    else if (elx)
      line = `It's thin, but it took. "${elx.name}," ${S.F} says. "Just the one bottle out of that: a steadier hand would have got two."`;
    else if (rem && g.item === 'potionGreater')
      line = `It settles slow and heavy in the bottle, cool as a cellar, and the colour goes all the way down. ${S.F} tips it against the light and whistles. "A Greater remedy. That'll knit a mage back together overnight. Drink it after the fight, mind, not in it: it works by the hour."`;
    else if (rem && g.item === 'potion')
      line = `It comes over thick and steady and smells of rain on stone. "A Remedy," ${S.F} says, corking it. "Not quick, but thorough: drink it and walk, and you'll be mended by the next town."`;
    else if (rem)
      line = `It's thin, but it's steady. "A Lesser remedy," ${S.F} says. "It'll mend you a little over an afternoon. Steadier hands next time."`;
    else if (g.item === 'potionGreater')
      line = `It runs clear as a jewel and glows faintly in the bottle. ${S.F} holds it up to the window and goes quiet. "That," he says at last, "is a Greater draught. I've known Masters who couldn't."`;
    else if (g.item === 'potion')
      line = `A good clean draught, warm to hold. "A proper Healing draught," ${S.F} says, corking it. "Any dealer would take that."`;
    else
      line = `It's thin and a bit cloudy, but it's a draught. "Lesser," ${S.F} says. "It'll take the edge off a bad day. Steadier hands next time."`;
    say(line);
    const more = S.o.again && S.o.again();
    ctl(
      `<div class="lb-card lb-got"><b>${esc(api.itemName ? api.itemName(item) : item)}${n > 1 ? ' ×' + n : ''}</b>${rows}</div>` +
        (more ? `<button class="ex-btn lb-go" id="lb-again" type="button">Brew another</button>` : '') +
        `<button class="ex-btn" id="lb-done" type="button">Leave the bench</button>`
    );
    const res = {
      grade: g ? g.item : null,
      item,
      n,
      scores: Object.assign({}, S.scores),
      t: S.scores.titrate,
      d: S.scores.distil,
      abandoned
    };
    $('lb-done').onclick = () => close(res);
    if (more) $('lb-again').onclick = () => close(Object.assign(res, { again: true }));
  }
  function finishUnweave(abandoned) {
    const api = S.api,
      sc = S.scores.crystal,
      ok = !abandoned && sc != null && sc >= UNWEAVE_PASS,
      n = S.o.yield || 2,
      sp = S.o.spillName || 'spill';
    S.stage = 'result';
    if (ok) {
      api.takeItem('muddle_' + S.elem, 1);
      api.addSpill(S.elem, n);
    }
    api.passTime && api.passTime(UNWEAVE_MIN);
    api.save && api.save();
    step('The result');
    note('');
    say(
      ok
        ? `${S.F} tips the crystals out onto a cloth: ${n} clean pieces of ${sp}, and a puddle of brown liquor left behind. "There. Good as new, and nothing lost but the afternoon."`
        : abandoned
          ? `You let it cool. It settles back into the same cloudy muddle. "No harm done," ${S.F} says. "Again whenever you like."`
          : `The crystals come out grey and sticky and slump back into the liquor as it cools. "Too much muck came with it," ${S.F} says. "It's a muddle still. Seed it as it saturates, and cool it slower. Again?"`
    );
    const more = !ok && S.o.again && S.o.again();
    ctl(
      `<div class="lb-card lb-got"><b>${ok ? n + ' × ' + esc(sp) : esc(api.itemName ? api.itemName('muddle_' + S.elem) : 'A muddle')}</b>` +
        (sc != null
          ? `<table class="lb-res"><tr><td>Crystallisation</td><td>${S.rows.crystal || ''}</td><td><b>${sc}</b></td></tr></table>`
          : '') +
        `</div>` +
        (more ? `<button class="ex-btn lb-go" id="lb-again" type="button">Try again</button>` : '') +
        `<button class="ex-btn" id="lb-done" type="button">Leave the bench</button>`
    );
    const res = { unweave: true, ok, score: sc, abandoned };
    $('lb-done').onclick = () => close(res);
    if (more) $('lb-again').onclick = () => close(Object.assign(res, { again: true }));
  }
  function close(res) {
    cancelAnimationFrame(raf);
    root.hidden = true;
    document.body.classList.remove('lab-on');
    const s = S;
    S = null;
    s && s.done && s.done(res || { abandoned: true, item: null });
  }

  function update(dt, now) {
    if (S.stage === 'titrate') updTitrate(dt, now);
    else if (S.stage === 'distil') updDistil(dt, now);
    else if (UPDATES[S.stage]) UPDATES[S.stage](dt, now);
  }

  // ── drawing ──
  // An alchemist's cell under the Laboratory: a stone wall with a moonlit window, shelves of glowing jars and
  // the Arcana circle turning on the wall; a dark oak bench with a chalked sigil under the work; brass and
  // copper fittings, glowing liquors, candles and drifting motes in the spill's colour. The still parts are
  // painted once a size into an off-screen canvas (`paintRoom`), the moving ones every frame.
  const GLYPHS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];
  const JAR_COLS = ['#7ad8a0', '#e070c0', '#60b0ff', '#ffb050', '#b080ff', '#ff6060', '#d0f070'];
  let room = null; // {key, c}
  let ringC = null; // the glyph circle, painted once
  let motes = [];
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const benchY = H => H * 0.86;
  function paintRoom(W, H) {
    const dpr = Math.min(2, window.devicePixelRatio || 1),
      key = W + 'x' + H + '@' + dpr;
    if (room && room.key === key) return room.c;
    const c = document.createElement('canvas');
    c.width = Math.round(W * dpr);
    c.height = Math.round(H * dpr);
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = rng(7),
      by = benchY(H);
    // the wall: dressed stone, each block its own shade
    g.fillStyle = '#1c1724';
    g.fillRect(0, 0, W, by);
    const bh = Math.max(22, H * 0.07),
      bw = bh * 2.2;
    for (let r = 0, y = 0; y < by; r++, y += bh)
      for (let x = r % 2 ? -bw / 2 : 0; x < W; x += bw) {
        const l = 20 + R() * 10;
        g.fillStyle = `hsl(${262 + R() * 16},${12 + R() * 8}%,${l}%)`;
        g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
        g.fillStyle = 'rgba(255,255,255,0.04)';
        g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
      }
    // a gothic window, moonlight through it
    const wx = W * 0.5,
      ww = Math.min(W * 0.16, 90),
      wt = H * 0.06,
      wb = H * 0.4;
    const arch = () => {
      g.beginPath();
      g.moveTo(wx - ww, wb);
      g.lineTo(wx - ww, wt + ww);
      g.quadraticCurveTo(wx - ww, wt, wx, wt - ww * 0.15);
      g.quadraticCurveTo(wx + ww, wt, wx + ww, wt + ww);
      g.lineTo(wx + ww, wb);
      g.closePath();
    };
    const sky = g.createLinearGradient(0, wt, 0, wb);
    sky.addColorStop(0, '#0e1a3c');
    sky.addColorStop(1, '#27305a');
    arch();
    g.fillStyle = sky;
    g.fill();
    g.save();
    arch();
    g.clip();
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(230,235,255,${0.3 + R() * 0.6})`;
      g.fillRect(wx - ww + R() * ww * 2, wt - ww * 0.15 + R() * (wb - wt), 1.2, 1.2);
    }
    const mx = wx + ww * 0.35,
      my = wt + ww * 0.7,
      mr = ww * 0.28;
    const mg = g.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 3);
    mg.addColorStop(0, 'rgba(220,230,255,0.45)');
    mg.addColorStop(1, 'rgba(220,230,255,0)');
    g.fillStyle = mg;
    g.fillRect(wx - ww, wt - ww, ww * 2, wb - wt + ww);
    g.fillStyle = '#eef0ff';
    g.beginPath();
    g.arc(mx, my, mr, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#18234a';
    g.beginPath();
    g.arc(mx + mr * 0.45, my - mr * 0.15, mr * 0.9, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // its lead tracery and stone frame
    g.strokeStyle = '#0c0a10';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(wx, wt - ww * 0.15);
    g.lineTo(wx, wb);
    for (let y = wt + ww * 0.8; y < wb; y += ww * 0.55) {
      g.moveTo(wx - ww, y);
      g.lineTo(wx + ww, y);
    }
    g.stroke();
    arch();
    g.lineWidth = 7;
    g.strokeStyle = '#4a4252';
    g.stroke();
    g.fillStyle = '#4a4252';
    g.fillRect(wx - ww - 10, wb, ww * 2 + 20, 8);
    // a shaft of moonlight falling to the bench
    const sh = g.createLinearGradient(0, wb, 0, by);
    sh.addColorStop(0, 'rgba(170,190,255,0.12)');
    sh.addColorStop(1, 'rgba(170,190,255,0)');
    g.fillStyle = sh;
    g.beginPath();
    g.moveTo(wx - ww, wb);
    g.lineTo(wx + ww, wb);
    g.lineTo(wx + ww * 2.2, by);
    g.lineTo(wx - ww * 0.4, by);
    g.fill();
    // shelves of jars, both walls
    for (const side of [0, 1]) {
      const sx0 = side ? W * 0.8 : W * 0.02,
        sx1 = side ? W * 0.98 : W * 0.2;
      for (let k = 0; k < 2; k++) {
        const sy = H * (0.22 + k * 0.24);
        let x = sx0 + 4;
        while (x < sx1 - 10) {
          const jw = 8 + R() * 12,
            jh = 14 + R() * 22,
            col = JAR_COLS[Math.floor(R() * JAR_COLS.length)],
            round = R() < 0.4;
          // the liquor inside, glowing a little
          const gl = g.createRadialGradient(
            x + jw / 2,
            sy - jh * 0.3,
            1,
            x + jw / 2,
            sy - jh * 0.3,
            jw * 1.6
          );
          gl.addColorStop(0, col + '55');
          gl.addColorStop(1, col + '00');
          g.fillStyle = gl;
          g.fillRect(x - jw, sy - jh * 1.5, jw * 3, jh * 1.6);
          g.fillStyle = col + 'aa';
          if (round) {
            g.beginPath();
            g.arc(x + jw / 2, sy - jw / 2, jw / 2, 0, Math.PI * 2);
            g.fill();
            g.fillRect(x + jw * 0.35, sy - jw - jh * 0.3, jw * 0.3, jh * 0.3);
          } else g.fillRect(x, sy - jh * 0.7, jw, jh * 0.7);
          g.strokeStyle = 'rgba(220,235,255,0.35)';
          g.lineWidth = 1;
          if (round) {
            g.beginPath();
            g.arc(x + jw / 2, sy - jw / 2, jw / 2, 0, Math.PI * 2);
            g.stroke();
          } else g.strokeRect(x, sy - jh, jw, jh);
          // a cork
          g.fillStyle = '#8a6a44';
          g.fillRect(x + jw * 0.3, sy - (round ? jw + jh * 0.3 : jh) - 3, jw * 0.4, 4);
          x += jw + 4 + R() * 6;
        }
        // the plank
        g.fillStyle = '#3e2a1c';
        g.fillRect(sx0, sy, sx1 - sx0, 5);
        g.fillStyle = '#5a3e28';
        g.fillRect(sx0, sy, sx1 - sx0, 1.5);
      }
    }
    // the bench: dark oak, grain, a brass edge
    const bg = g.createLinearGradient(0, by, 0, H);
    bg.addColorStop(0, '#4a3020');
    bg.addColorStop(1, '#22160e');
    g.fillStyle = bg;
    g.fillRect(0, by, W, H - by);
    g.strokeStyle = 'rgba(0,0,0,0.25)';
    g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const y = by + 6 + R() * (H - by - 8);
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= W; x += 40) g.lineTo(x, y + Math.sin(x / 70 + i) * 2);
      g.stroke();
    }
    const eg = g.createLinearGradient(0, by - 3, 0, by + 4);
    eg.addColorStop(0, '#f0d080');
    eg.addColorStop(1, '#7a5420');
    g.fillStyle = eg;
    g.fillRect(0, by - 2, W, 5);
    // the wall's shadow over the bench, and a vignette
    const vg = g.createRadialGradient(
      W / 2,
      H * 0.55,
      Math.min(W, H) * 0.3,
      W / 2,
      H * 0.55,
      Math.max(W, H) * 0.8
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    room = { key, c };
    return c;
  }
  // the Arcana circle, painted once and turned
  function glyphRing() {
    if (ringC) return ringC;
    const n = 360,
      c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'),
      r = n / 2;
    g.translate(r, r);
    g.strokeStyle = 'rgba(200,170,255,0.8)';
    g.lineWidth = 2;
    for (const k of [0.96, 0.76, 0.72]) {
      g.beginPath();
      g.arc(0, 0, r * k, 0, Math.PI * 2);
      g.stroke();
    }
    // the hexagram inside
    g.lineWidth = 1.5;
    for (const o of [0, Math.PI / 3]) {
      g.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = o + (i * Math.PI * 2) / 3 - Math.PI / 2;
        g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(220,200,255,0.95)';
    g.font = `${r * 0.15}px serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    GLYPHS.forEach((s, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      g.save();
      g.translate(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      g.rotate(a + Math.PI / 2);
      g.fillText(s, 0, 0);
      g.restore();
    });
    ringC = c;
    return c;
  }
  // the sigil chalked on the bench under the work, pulsing in the spill's colour
  function sigil(x, y, r, now, col, bright) {
    cx.save();
    cx.translate(x, y);
    cx.scale(1, 0.28);
    const a = 0.35 + 0.2 * Math.sin(now / 700) + (bright || 0);
    const gl = cx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.3);
    gl.addColorStop(0, rgb(col, a * 0.5));
    gl.addColorStop(1, rgb(col, 0));
    cx.fillStyle = gl;
    cx.beginPath();
    cx.arc(0, 0, r * 1.3, 0, Math.PI * 2);
    cx.fill();
    cx.rotate(spin(now, 30000));
    cx.strokeStyle = rgb(col, Math.min(1, a + 0.3));
    cx.lineWidth = 2.5;
    cx.beginPath();
    cx.arc(0, 0, r, 0, Math.PI * 2);
    cx.stroke();
    cx.lineWidth = 1.2;
    cx.beginPath();
    cx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
    for (let i = 0; i <= 5; i++) {
      const t = (i * 2 * Math.PI * 2) / 5;
      cx[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r * 0.8, Math.sin(t) * r * 0.8);
    }
    cx.stroke();
    cx.restore();
  }
  // a time-based angle that stays small (canvas angles are 32-bit floats)
  const spin = (now, ms) => ((now % ms) / ms) * Math.PI * 2;
  function candle(x, y, s, now, i) {
    const h = 26 * s,
      w = 7 * s;
    cx.fillStyle = '#e8dcc0';
    cx.fillRect(x - w / 2, y - h, w, h);
    cx.fillStyle = 'rgba(255,255,255,0.35)';
    cx.fillRect(x - w / 2, y - h, w * 0.3, h);
    // the wax dribble and holder
    cx.fillStyle = '#b08840';
    cx.beginPath();
    cx.ellipse(x, y, w * 1.4, w * 0.45, 0, 0, Math.PI * 2);
    cx.fill();
    const f = 0.85 + 0.15 * Math.sin(now / 90 + i * 3) + 0.08 * Math.sin(now / 37 + i),
      fy = y - h - 2;
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    const gl = cx.createRadialGradient(x, fy - 6 * s, 1, x, fy - 6 * s, 70 * s * f);
    gl.addColorStop(0, 'rgba(255,190,90,0.35)');
    gl.addColorStop(1, 'rgba(255,150,60,0)');
    cx.fillStyle = gl;
    cx.fillRect(x - 80 * s, fy - 80 * s, 160 * s, 160 * s);
    cx.restore();
    cx.fillStyle = '#ffd27a';
    cx.beginPath();
    cx.moveTo(x - 3 * s, fy);
    cx.quadraticCurveTo(x, fy - 16 * s * f, x + 3 * s, fy);
    cx.fill();
    cx.fillStyle = '#fff6d8';
    cx.beginPath();
    cx.ellipse(x, fy - 3 * s, 1.4 * s, 3.5 * s * f, 0, 0, Math.PI * 2);
    cx.fill();
  }
  // motes drifting up in the spill's colour
  function drawMotes(W, H, dt, col) {
    while (motes.length < 26)
      motes.push({
        x: Math.random() * W,
        y: H * (0.3 + Math.random() * 0.6),
        v: 6 + Math.random() * 14,
        p: Math.random() * 6,
        r: 0.8 + Math.random() * 1.8
      });
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      m.y -= m.v * dt;
      m.p += dt;
      if (m.y < -5) {
        m.y = H * 0.9;
        m.x = Math.random() * W;
      }
      const a = 0.25 + 0.25 * Math.sin(m.p * 2);
      cx.fillStyle = rgb(col, a);
      cx.beginPath();
      cx.arc(m.x + Math.sin(m.p) * 6, m.y, m.r, 0, Math.PI * 2);
      cx.fill();
    }
    cx.restore();
  }
  // glass: a faint tint inside, a bright rim and a highlight down the left
  function glassy(x, y0, y1) {
    cx.save();
    cx.fillStyle = 'rgba(190,215,255,0.07)';
    cx.fill();
    cx.strokeStyle = 'rgba(225,240,255,0.8)';
    cx.lineWidth = 2;
    cx.stroke();
    cx.clip();
    if (x != null) {
      const g = cx.createLinearGradient(x, 0, x + 10, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.35)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      cx.fillStyle = g;
      cx.fillRect(x, y0, 10, y1 - y0);
    }
    cx.restore();
  }
  // a liquor's glow, added on top
  function liquorGlow(x, y, r, col, a) {
    cx.save();
    cx.globalCompositeOperation = 'lighter';
    const g = cx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, rgb(col, a));
    g.addColorStop(1, rgb(col, 0));
    cx.fillStyle = g;
    cx.fillRect(x - r, y - r, r * 2, r * 2);
    cx.restore();
  }
  function brass(x0, y0, x1, y1) {
    const g = cx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#6a4a18');
    g.addColorStop(0.35, '#f4d88a');
    g.addColorStop(0.6, '#b8862e');
    g.addColorStop(1, '#5a3c12');
    return g;
  }
  function copper(x0, y0, x1, y1) {
    const g = cx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#5a2a14');
    g.addColorStop(0.4, '#e89060');
    g.addColorStop(0.65, '#b0582c');
    g.addColorStop(1, '#4a200e');
    return g;
  }
  let lastDraw = 0;
  function draw(now) {
    const W = S.W,
      H = S.H;
    if (!W || !H) return;
    const dt = Math.min(0.1, lastDraw ? (now - lastDraw) / 1000 : 0.016);
    lastDraw = now;
    cx.clearRect(0, 0, W, H);
    cx.drawImage(paintRoom(W, H), 0, 0, W, H);
    const elCol = hex(HEART_COL[S.elem] || '#b07aff');
    // the Arcana circle on the wall, turning slowly behind the work
    const rr = Math.min(W, H) * 0.36,
      rx = S.stage === 'distil' || S.stage === 'done' || S.stage === 'result' ? W * 0.5 : W * 0.5,
      ry = H * 0.42;
    cx.save();
    cx.globalAlpha = 0.16 + 0.05 * Math.sin(now / 1500);
    cx.translate(rx, ry);
    cx.rotate(spin(now, 120000));
    cx.drawImage(glyphRing(), -rr, -rr, rr * 2, rr * 2);
    cx.restore();
    const by = benchY(H),
      s = Math.min(W / 460, H / 460);
    candle(W * 0.08, by + 2, s, now, 0);
    candle(W * 0.93, by + 2, s * 0.85, now, 1);
    const at =
      S.stage === 'intro' ? 'intro' : S.cur || (S.stage === 'result' ? S.plan[S.plan.length - 1] : 'intro');
    if (at === 'intro') drawIntro(W, H, now, elCol);
    else if (at === 'titrate') drawTitration(W, H, now);
    else if (at === 'distil') drawAlembic(W, H, now, elCol);
    else if (DRAWS[at]) DRAWS[at](W, H, now, elCol);
    drawMotes(W, H, dt, elCol);
    if (S.soot > 0) {
      cx.fillStyle = `rgba(20,16,14,${S.soot * 0.55})`;
      cx.fillRect(0, 0, W, H);
    }
  }
  function drawIntro(W, H, now, col) {
    // the spill in a stone mortar on the sigil, crystals turning in a glow
    const by = benchY(H),
      x = W / 2,
      y = by - 4,
      r = Math.min(W, H) * 0.14;
    sigil(x, by + 4, r * 1.9, now, col, 0.15);
    liquorGlow(x, y - r * 0.5, r * 2.2, col, 0.35);
    // the mortar
    const mg = cx.createLinearGradient(x - r, 0, x + r, 0);
    mg.addColorStop(0, '#4a4452');
    mg.addColorStop(0.4, '#9a94a4');
    mg.addColorStop(1, '#3a3442');
    cx.fillStyle = mg;
    cx.beginPath();
    cx.moveTo(x - r, y - r * 0.55);
    cx.quadraticCurveTo(x - r, y, x - r * 0.5, y);
    cx.lineTo(x + r * 0.5, y);
    cx.quadraticCurveTo(x + r, y, x + r, y - r * 0.55);
    cx.fill();
    cx.fillStyle = '#2a2430';
    cx.beginPath();
    cx.ellipse(x, y - r * 0.55, r, r * 0.22, 0, 0, Math.PI * 2);
    cx.fill();
    // the crystals floating over it
    for (let i = 0; i < 2; i++) {
      const a = spin(now, 5000) + i * Math.PI,
        cxp = x + Math.cos(a) * r * 0.45,
        cyp = y - r * 0.95 + Math.sin(a) * r * 0.12 + Math.sin(now / 500 + i) * 4,
        k = r * 0.22;
      liquorGlow(cxp, cyp, k * 3, col, 0.5);
      cx.fillStyle = rgb(col, 0.95);
      cx.beginPath();
      cx.moveTo(cxp, cyp - k * 1.3);
      cx.lineTo(cxp + k * 0.6, cyp);
      cx.lineTo(cxp, cyp + k * 0.9);
      cx.lineTo(cxp - k * 0.6, cyp);
      cx.closePath();
      cx.fill();
      cx.fillStyle = 'rgba(255,255,255,0.55)';
      cx.beginPath();
      cx.moveTo(cxp, cyp - k * 1.3);
      cx.lineTo(cxp - k * 0.6, cyp);
      cx.lineTo(cxp, cyp);
      cx.closePath();
      cx.fill();
    }
    // the pestle leaning in
    cx.strokeStyle = '#b0aab8';
    cx.lineWidth = r * 0.14;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(x + r * 0.3, y - r * 0.5);
    cx.lineTo(x + r * 1.1, y - r * 1.4);
    cx.stroke();
    cx.lineCap = 'butt';
  }
  // a conical flask: centre x, base y, half width w
  function flaskPath(x, yb, w, h) {
    const neck = w * 0.22;
    cx.beginPath();
    cx.moveTo(x - neck, yb - h);
    cx.lineTo(x - neck, yb - h * 0.72);
    cx.lineTo(x - w, yb - w * 0.12);
    cx.quadraticCurveTo(x - w, yb, x - w * 0.85, yb);
    cx.lineTo(x + w * 0.85, yb);
    cx.quadraticCurveTo(x + w, yb, x + w, yb - w * 0.12);
    cx.lineTo(x + neck, yb - h * 0.72);
    cx.lineTo(x + neck, yb - h);
  }
  function drawTitration(W, H, now) {
    const s = Math.min(W / 420, H / 520),
      bx = W / 2,
      top = H * 0.05,
      bh = H * 0.5,
      bw = Math.max(16, 22 * s),
      yb = benchY(H),
      fw = 92 * s,
      fh = 150 * s,
      swirl = now < S.swirlUntil ? Math.sin(now / 50) * 0.06 : 0;
    const bulk = S.v - S.local,
      pH = pHAt(S.Ca, bulk),
      col = leafColour(pH),
      fillTop = yb - fh * 0.42;
    // the sigil under the flask takes the liquor's colour
    sigil(bx, yb + 3, fw * 1.35, now, col, 0);
    // the stand: a brass rod on a carved foot, a crystal on top
    const rx = bx - bw * 2.6;
    cx.fillStyle = brass(rx - 4, 0, rx + 8, 0);
    cx.fillRect(rx - 1, top - 4, 7, yb - top);
    cx.fillStyle = brass(rx - 30 * s, 0, rx + 36 * s, 0);
    cx.beginPath();
    cx.ellipse(rx + 2.5, yb - 2, 32 * s, 7 * s, 0, 0, Math.PI * 2);
    cx.fill();
    liquorGlow(rx + 2.5, top - 10, 22 * s, [180, 140, 255], 0.5);
    cx.fillStyle = '#c8a8ff';
    cx.beginPath();
    cx.moveTo(rx + 2.5, top - 22 * s);
    cx.lineTo(rx + 8, top - 8);
    cx.lineTo(rx + 2.5, top - 2);
    cx.lineTo(rx - 3, top - 8);
    cx.closePath();
    cx.fill();
    // the clamp arm, a little claw round the burette
    const ay = top + bh * 0.3;
    cx.fillStyle = brass(0, ay - 3, 0, ay + 5);
    cx.fillRect(rx, ay - 2, bx - rx - bw / 2, 6);
    cx.strokeStyle = brass(bx - bw, 0, bx + bw, 0);
    cx.lineWidth = 4;
    cx.beginPath();
    cx.ellipse(bx, ay + 1, bw * 0.75, 6, 0, 0, Math.PI * 2);
    cx.stroke();
    // the burette: 0 at the top, 50 at the bottom; lime water a faint milky cyan
    const lvl = top + (S.v / 50) * bh;
    cx.fillStyle = 'rgba(200,245,240,0.38)';
    cx.fillRect(bx - bw / 2, lvl, bw, top + bh - lvl);
    cx.beginPath();
    cx.rect(bx - bw / 2, top, bw, bh);
    glassy(bx - bw / 2 + 2, top, top + bh);
    cx.fillStyle = brass(bx - bw, 0, bx + bw, 0);
    cx.fillRect(bx - bw / 2 - 3, top - 6, bw + 6, 7);
    cx.fillStyle = 'rgba(240,235,220,0.92)';
    cx.font = `${Math.max(9, 10 * s)}px Cinzel, Georgia, serif`;
    cx.textAlign = 'right';
    for (let m = 0; m <= 50; m++) {
      const y = top + (m / 50) * bh,
        big = m % 5 === 0;
      cx.fillRect(bx + bw / 2 - (big ? bw * 0.5 : bw * 0.25), y, big ? bw * 0.5 : bw * 0.25, 1);
      if (big && m % 10 === 0) cx.fillText(String(m), bx - bw / 2 - 5, y + 4);
    }
    // the Easy mark: where the endpoint is
    if (S.diff === 'easy') {
      const y = top + (S.veq / 50) * bh;
      liquorGlow(bx, y, bw * 1.4, [255, 216, 96], 0.45);
      cx.fillStyle = '#ffd860';
      cx.fillRect(bx - bw * 0.9, y - 1, bw * 1.8, 3);
    }
    // the meniscus
    cx.fillStyle = 'rgba(255,255,255,0.9)';
    cx.fillRect(bx - bw / 2, lvl - 1, bw, 2);
    // the stopcock (a brass key with a rune) and the tip
    const tipY = top + bh + 34 * s,
      ky = top + bh + 12 * s;
    cx.beginPath();
    cx.moveTo(bx - 4, top + bh);
    cx.lineTo(bx - 2, tipY);
    cx.lineTo(bx + 2, tipY);
    cx.lineTo(bx + 4, top + bh);
    glassy(null);
    cx.save();
    cx.translate(bx, ky);
    cx.rotate(S.pouring ? 0 : Math.PI / 2);
    cx.fillStyle = brass(-14 * s, -4, 14 * s, 4);
    cx.fillRect(-14 * s, -3, 28 * s, 6);
    cx.restore();
    cx.fillStyle = brass(bx - 8 * s, ky - 8 * s, bx + 8 * s, ky + 8 * s);
    cx.beginPath();
    cx.arc(bx, ky, 7 * s, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = S.pouring ? '#9affb0' : '#5a3c12';
    cx.font = `${Math.max(8, 9 * s)}px serif`;
    cx.textAlign = 'center';
    cx.fillText('⊕', bx, ky + 3.5 * s);
    if (S.pouring) liquorGlow(bx, ky, 18 * s, [150, 255, 180], 0.4);
    // the flask
    cx.save();
    cx.translate(bx, yb);
    cx.rotate(swirl);
    cx.translate(-bx, -yb);
    flaskPath(bx, yb, fw, fh);
    cx.save();
    cx.clip();
    const lg = cx.createLinearGradient(0, fillTop, 0, yb);
    lg.addColorStop(0, rgb(col, 0.78));
    lg.addColorStop(
      1,
      rgb(
        col.map(v => v * 0.6),
        0.95
      )
    );
    cx.fillStyle = lg;
    const wob = swirl ? Math.sin(now / 40) * 3 : 0;
    cx.fillRect(bx - fw, fillTop + wob, fw * 2, yb - fillTop);
    // its surface
    cx.fillStyle = rgb(
      col.map(v => Math.min(255, v + 70)),
      0.6
    );
    cx.fillRect(bx - fw, fillTop + wob, fw * 2, 2);
    // where the drops land: the local colour, strongest just under the tip
    if (S.local > 0.0005) {
      const lp = pHAt(S.Ca, bulk + Math.min(S.local * 25, 6)),
        lc = leafColour(lp),
        a = clamp(S.local * 30, 0, 0.95),
        rg = cx.createRadialGradient(
          bx,
          fillTop + 6,
          2,
          bx,
          fillTop + 6,
          fw * (0.25 + Math.min(0.6, S.local * 4))
        );
      rg.addColorStop(0, rgb(lc, a));
      rg.addColorStop(1, rgb(lc, 0));
      cx.fillStyle = rg;
      cx.fillRect(bx - fw, fillTop - 4, fw * 2, yb - fillTop + 4);
    }
    // a slow swirl of light in the liquor, faster when swirled
    cx.globalCompositeOperation = 'lighter';
    const sp = now < S.swirlUntil ? 600 : 3500;
    for (let i = 0; i < 7; i++) {
      const a = spin(now, sp) + i * 0.9,
        px = bx + Math.cos(a) * fw * 0.55 * ((i % 3) / 3 + 0.4),
        py = yb - (yb - fillTop) * 0.45 + Math.sin(a) * (yb - fillTop) * 0.25;
      cx.fillStyle = `rgba(255,255,255,${0.12 + 0.1 * Math.sin(now / 300 + i)})`;
      cx.beginPath();
      cx.arc(px, py, 1.6 + (i % 2), 0, Math.PI * 2);
      cx.fill();
    }
    cx.globalCompositeOperation = 'source-over';
    cx.restore();
    liquorGlow(bx, yb - fh * 0.18, fw * 1.2, col, 0.22);
    flaskPath(bx, yb, fw, fh);
    glassy(bx - fw * 0.75, yb - fh, yb);
    cx.restore();
    // falling drops, glinting
    const g = 900 * s;
    S.drops = S.drops.filter(d => {
      const t = (now - d.t) / 1000,
        y = tipY + 0.5 * g * t * t;
      if (y > fillTop) return false;
      cx.fillStyle = 'rgba(220,255,250,0.95)';
      cx.beginPath();
      cx.arc(bx, y, d.stream ? 2 : 3, 0, Math.PI * 2);
      cx.fill();
      if (!d.stream) liquorGlow(bx, y, 8, [200, 255, 245], 0.35);
      return true;
    });
    cx.textAlign = 'left';
  }
  function drawAlembic(W, H, now, elCol) {
    const s = Math.min(W / 520, H / 420),
      yb = benchY(H),
      px = W * 0.3,
      pw = 64 * s,
      c = boiling(),
      out = now < S.outUntil,
      fl = out ? 0 : S.flame;
    // the athanor: a squat brick furnace with an arched mouth
    const aw = pw * 1.25,
      ah = pw * 1.05,
      at = yb - ah;
    sigil(px, yb + 3, aw * 1.4, now, elCol, fl * 0.2);
    const fg = cx.createLinearGradient(px - aw, 0, px + aw, 0);
    fg.addColorStop(0, '#2a1e1c');
    fg.addColorStop(0.45, '#5a4038');
    fg.addColorStop(1, '#241a18');
    cx.fillStyle = fg;
    cx.fillRect(px - aw, at, aw * 2, ah);
    cx.strokeStyle = 'rgba(0,0,0,0.4)';
    cx.lineWidth = 1;
    for (let r = 0, y = at; y < yb; r++, y += 10 * s) {
      cx.beginPath();
      cx.moveTo(px - aw, y);
      cx.lineTo(px + aw, y);
      for (let x = px - aw + (r % 2 ? 9 * s : 0); x < px + aw; x += 18 * s) {
        cx.moveTo(x, y);
        cx.lineTo(x, y + 10 * s);
      }
      cx.stroke();
    }
    cx.fillStyle = brass(0, at - 6, 0, at + 4);
    cx.fillRect(px - aw - 5, at - 5, aw * 2 + 10, 7);
    // the mouth and its fire: salamander fire, orange tongues over a blue root, sparks
    const mw = aw * 0.5,
      mt = yb - ah * 0.72;
    cx.fillStyle = '#0c0808';
    cx.beginPath();
    cx.moveTo(px - mw, yb);
    cx.lineTo(px - mw, mt + mw);
    cx.arc(px, mt + mw, mw, Math.PI, 0);
    cx.lineTo(px + mw, yb);
    cx.fill();
    if (fl > 0) {
      liquorGlow(px, yb - mw * 0.6, aw * (1.4 + fl * 1.6), [255, 140, 50], 0.25 + fl * 0.35);
      cx.save();
      cx.beginPath();
      cx.moveTo(px - mw, yb);
      cx.lineTo(px - mw, mt + mw);
      cx.arc(px, mt + mw, mw, Math.PI, 0);
      cx.lineTo(px + mw, yb);
      cx.clip();
      const fh = (10 + fl * 38) * s;
      const tongues = [
        ['#3a70ff', 1.0, 0.35],
        ['#ff6a1a', 0.95, 1],
        ['#ffb040', 0.7, 0.85],
        ['#fff0b0', 0.4, 0.6]
      ];
      for (let i = 0; i < tongues.length; i++) {
        const [colr, wk, hk] = tongues[i];
        for (let j = -1; j <= 1; j++) {
          const w = mw * 0.42 * wk * (0.8 + fl * 0.4),
            h = fh * hk * (0.85 + 0.15 * Math.sin(now / 55 + i * 2 + j * 1.7)),
            fx = px + j * mw * 0.45;
          cx.fillStyle = colr;
          cx.beginPath();
          cx.moveTo(fx - w, yb);
          cx.quadraticCurveTo(fx - w * 0.2, yb - h, fx + Math.sin(now / 90 + j) * w * 0.3, yb - h * 1.35);
          cx.quadraticCurveTo(fx + w * 0.2, yb - h, fx + w, yb);
          cx.fill();
        }
      }
      cx.restore();
      // sparks up out of the mouth
      cx.save();
      cx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4 + fl * 10; i++) {
        const t = (now / (700 - fl * 300) + i * 0.37) % 1,
          sx = px + Math.sin(i * 12.9) * mw * 0.8 + Math.sin(now / 200 + i) * 4,
          sy = mt + mw * 0.3 - t * ah * 0.6;
        cx.fillStyle = `rgba(255,${170 + (i % 3) * 30},80,${1 - t})`;
        cx.fillRect(sx, sy, 2, 2);
      }
      cx.restore();
    }
    // the cucurbit (the pot) sitting in the athanor's collar
    const py = at - pw * 0.78,
      left = S.pot.heads + S.pot.heart + S.pot.tails,
      full = D.heads.n + D.heart.n + D.tails.n,
      potCol = [120, 90, 160].map((v, i) => Math.round(lerp(v, elCol[i], 0.35 * (S.pot.heart / D.heart.n))));
    cx.save();
    cx.beginPath();
    cx.arc(px, py, pw, 0, Math.PI * 2);
    cx.clip();
    const ly = py + pw - (left / full) * pw * 1.6;
    const pg = cx.createLinearGradient(0, ly, 0, py + pw);
    pg.addColorStop(0, rgb(potCol, 0.7));
    pg.addColorStop(
      1,
      rgb(
        potCol.map(v => v * 0.5),
        0.9
      )
    );
    cx.fillStyle = pg;
    cx.fillRect(px - pw, ly, pw * 2, py + pw - ly);
    // boiling: bubbles, more with the rate; vapour curling up; froth rising
    const boilingNow = S.T >= D[c].bp - 0.5 && fl > 0;
    if (boilingNow) {
      for (let i = 0; i < 6 + fl * 14; i++) {
        const bxp = px + Math.sin(i * 7.3 + now / 200) * pw * 0.7,
          byp = py + pw - ((now / 8 + i * 37) % (py + pw - ly));
        cx.strokeStyle = 'rgba(255,255,255,0.55)';
        cx.lineWidth = 1;
        cx.beginPath();
        cx.arc(bxp, byp, 2 + (i % 3), 0, Math.PI * 2);
        cx.stroke();
      }
      const vc = c === 'heart' ? elCol : hex(D[c].col);
      cx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const t = (now / 1600 + i / 5) % 1,
          vx = px + Math.sin(t * 6 + i * 2) * pw * 0.35,
          vy = ly - t * (ly - (py - pw)),
          vr = pw * (0.15 + t * 0.3);
        const vg = cx.createRadialGradient(vx, vy, 1, vx, vy, vr);
        vg.addColorStop(0, rgb(vc, 0.22 * (1 - t)));
        vg.addColorStop(1, rgb(vc, 0));
        cx.fillStyle = vg;
        cx.fillRect(vx - vr, vy - vr, vr * 2, vr * 2);
      }
      cx.globalCompositeOperation = 'source-over';
    }
    if (S.froth > 0.05) {
      cx.fillStyle = `rgba(245,240,230,${0.5 + S.froth * 0.4})`;
      const fy = ly - S.froth * pw * 0.9;
      cx.beginPath();
      cx.moveTo(px - pw, ly);
      for (let x = -pw; x <= pw; x += 8) cx.lineTo(px + x, fy + Math.sin(x / 6 + now / 80) * 3);
      cx.lineTo(px + pw, ly);
      cx.fill();
    }
    cx.restore();
    liquorGlow(px, ly + (py + pw - ly) / 2, pw * 1.3, potCol, 0.2 + (boilingNow ? 0.12 : 0));
    cx.beginPath();
    cx.arc(px, py, pw, 0, Math.PI * 2);
    glassy(px - pw * 0.7, py - pw, py + pw);
    // the alembic's helm: a copper dome on the neck, its beak running down to the receivers
    const hx = px,
      hy = py - pw - 34 * s,
      hr = 26 * s,
      ex = W * 0.72,
      ey = yb - 120 * s;
    cx.fillStyle = 'rgba(190,215,255,0.1)';
    cx.fillRect(px - 9 * s, py - pw - 12 * s, 18 * s, 14 * s);
    cx.strokeStyle = 'rgba(225,240,255,0.7)';
    cx.lineWidth = 1.5;
    cx.strokeRect(px - 9 * s, py - pw - 12 * s, 18 * s, 14 * s);
    // the beak (drawn first, under the helm)
    cx.lineCap = 'round';
    cx.strokeStyle = copper(hx, hy - 6, hx, hy + 8);
    cx.lineWidth = 11 * s;
    cx.beginPath();
    cx.moveTo(hx + hr * 0.6, hy + 2);
    cx.lineTo(ex, ey);
    cx.stroke();
    cx.strokeStyle = 'rgba(255,200,160,0.5)';
    cx.lineWidth = 2;
    cx.beginPath();
    cx.moveTo(hx + hr * 0.6, hy - 2 * s);
    cx.lineTo(ex, ey - 4 * s);
    cx.stroke();
    // the cooling sleeve: a glass jacket of running water, a rune of Water on it
    const j0 = 0.3,
      j1 = 0.78,
      jx0 = lerp(hx + hr * 0.6, ex, j0),
      jy0 = lerp(hy + 2, ey, j0),
      jx1 = lerp(hx + hr * 0.6, ex, j1),
      jy1 = lerp(hy + 2, ey, j1);
    cx.strokeStyle = 'rgba(80,150,210,0.5)';
    cx.lineWidth = 24 * s;
    cx.beginPath();
    cx.moveTo(jx0, jy0);
    cx.lineTo(jx1, jy1);
    cx.stroke();
    cx.strokeStyle = 'rgba(225,240,255,0.45)';
    cx.lineWidth = 1.5;
    const nx = -(jy1 - jy0),
      ny = jx1 - jx0,
      nl = Math.hypot(nx, ny) || 1;
    for (const k of [-1, 1]) {
      const ox = (nx / nl) * 12 * s * k,
        oy = (ny / nl) * 12 * s * k;
      cx.beginPath();
      cx.moveTo(jx0 + ox, jy0 + oy);
      cx.lineTo(jx1 + ox, jy1 + oy);
      cx.stroke();
    }
    // ripples moving down the sleeve
    cx.fillStyle = 'rgba(200,235,255,0.5)';
    for (let i = 0; i < 4; i++) {
      const t = (now / 1400 + i / 4) % 1;
      cx.beginPath();
      cx.arc(lerp(jx0, jx1, t), lerp(jy0, jy1, t), 2 * s + 1, 0, Math.PI * 2);
      cx.fill();
    }
    for (const [jx, jy] of [
      [jx0, jy0],
      [jx1, jy1]
    ]) {
      cx.fillStyle = brass(jx - 8, jy - 8, jx + 8, jy + 8);
      cx.beginPath();
      cx.arc(jx, jy, 7 * s, 0, Math.PI * 2);
      cx.fill();
    }
    cx.lineCap = 'butt';
    // the helm itself
    cx.fillStyle = copper(hx - hr, hy - hr, hx + hr, hy + hr);
    cx.beginPath();
    cx.moveTo(hx - hr, hy + hr * 0.5);
    cx.quadraticCurveTo(hx - hr * 1.05, hy - hr * 0.9, hx, hy - hr);
    cx.quadraticCurveTo(hx + hr * 1.05, hy - hr * 0.9, hx + hr, hy + hr * 0.5);
    cx.lineTo(hx + 9 * s, py - pw - 10 * s);
    cx.lineTo(hx - 9 * s, py - pw - 10 * s);
    cx.closePath();
    cx.fill();
    cx.fillStyle = brass(hx - 6, 0, hx + 6, 0);
    cx.beginPath();
    cx.arc(hx, hy - hr - 3, 5 * s, 0, Math.PI * 2);
    cx.fill();
    // the helm's rune glows while the heart comes over
    cx.fillStyle = c === 'heart' && boilingNow ? rgb(elCol, 0.95) : 'rgba(60,30,14,0.8)';
    cx.font = `bold ${Math.max(10, 14 * s)}px serif`;
    cx.textAlign = 'center';
    cx.fillText('Φ', hx, hy + 4 * s);
    if (c === 'heart' && boilingNow) liquorGlow(hx, hy, hr * 1.4, elCol, 0.35);
    // the thermometer, on a carved plaque
    drawThermo(W * 0.06, H * 0.08, 26 * s, H * 0.6, s);
    // the receivers: a slops jar on the left, the draught's phial on the right
    const rx = { slops: ex - 36 * s, kept: ex + 42 * s };
    for (const k of ['slops', 'kept']) {
      const x = rx[k],
        r = k === 'kept' ? S.kept : S.slops,
        tot = r.heads + r.heart + r.tails,
        w = 30 * s,
        h = 70 * s,
        active = S.into === k;
      if (active) sigil(x, yb + 3, w * 1.4, now, [255, 216, 96], 0.25);
      let mixCol = null;
      flaskPath(x, yb, w, h);
      cx.save();
      cx.clip();
      if (tot > 0) {
        const mix = ORDER.map(f => [colArr(f), r[f] / tot]);
        mixCol = [0, 1, 2].map(i => Math.round(mix.reduce((a, [c, p]) => a + c[i] * p, 0)));
        const fy = yb - Math.min(1, tot / 22) * h * 0.65;
        cx.fillStyle = rgb(mixCol, 0.85);
        cx.fillRect(x - w, fy, w * 2, yb - fy);
      }
      cx.restore();
      if (mixCol && k === 'kept')
        liquorGlow(x, yb - h * 0.2, w * 1.6, mixCol, 0.3 * (r.heart / Math.max(1, tot)));
      flaskPath(x, yb, w, h);
      glassy(x - w * 0.7, yb - h, yb);
      // a parchment tag on a string
      const tw = 46 * s,
        th = 15 * s,
        tx = x - tw / 2,
        ty = yb + 6 * s;
      cx.fillStyle = active ? '#f6e2a8' : '#d8c8a4';
      cx.beginPath();
      cx.moveTo(tx, ty);
      cx.lineTo(tx + tw, ty);
      cx.lineTo(tx + tw - 4, ty + th);
      cx.lineTo(tx + 3, ty + th);
      cx.closePath();
      cx.fill();
      cx.fillStyle = active ? '#5a2c00' : '#4a3a2a';
      cx.font = `${active ? 'bold ' : ''}${Math.max(9, 10.5 * s)}px 'IM Fell English', Georgia, serif`;
      cx.textAlign = 'center';
      cx.fillText(k === 'kept' ? 'Draught' : 'Slops', x, ty + th * 0.75);
    }
    // the beak's spout over whichever receiver is under it, and the drips: the heart's glow and sparkle
    const sx = rx[S.into],
      sy = yb - 76 * s;
    cx.strokeStyle = copper(ex, ey, sx, sy);
    cx.lineWidth = 6 * s;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(ex, ey);
    cx.lineTo(sx, sy);
    cx.stroke();
    cx.lineCap = 'butt';
    S.falling = S.falling.filter(d => {
      d.y += 4 * s;
      if (sy + d.y > yb - 20 * s) return false;
      const ca = colArr(d.k),
        y = sy + d.y;
      cx.fillStyle = rgb(ca, 1);
      cx.beginPath();
      cx.arc(sx, y, 3 * s + 1, 0, Math.PI * 2);
      cx.fill();
      if (d.k === 'heart') {
        liquorGlow(sx, y, 12 * s, ca, 0.5);
        cx.fillStyle = 'rgba(255,255,255,0.9)';
        cx.fillRect(sx + Math.sin(d.y) * 5 * s, y - 3 * s, 1.5, 1.5);
      }
      return true;
    });
    cx.textAlign = 'left';
  }
  function colOf(k) {
    return k === 'heart' ? HEART_COL[S.elem] || '#ffb0d0' : D[k].col;
  }
  const colArr = k => hex(colOf(k));
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  // o: {lo, hi, T, bands: [[from, to, colour]], step} (the alembic's by default)
  function drawThermo(x, y, w, h, s, o) {
    o = o || {};
    const lo = o.lo != null ? o.lo : 20,
      hi = o.hi != null ? o.hi : 110,
      Tn = o.T != null ? o.T : S.T,
      tick = o.step || 10,
      yOf = t => y + h - ((t - lo) / (hi - lo)) * h;
    // the plaque: dark oak in a brass frame, an arched top
    const px0 = x - 8,
      pw = w + 52 * s,
      py0 = y - 18,
      ph = h + 64;
    cx.beginPath();
    cx.moveTo(px0, py0 + ph);
    cx.lineTo(px0, py0 + pw / 2);
    cx.arc(px0 + pw / 2, py0 + pw / 2, pw / 2, Math.PI, 0);
    cx.lineTo(px0 + pw, py0 + ph);
    cx.closePath();
    const pg = cx.createLinearGradient(px0, 0, px0 + pw, 0);
    pg.addColorStop(0, '#2a1a10');
    pg.addColorStop(0.5, '#4a3020');
    pg.addColorStop(1, '#22140c');
    cx.fillStyle = pg;
    cx.fill();
    cx.strokeStyle = brass(px0, py0, px0 + pw, py0 + ph);
    cx.lineWidth = 3;
    cx.stroke();
    // Easy: the three fractions' bands
    if (o.bands)
      for (const [a, b, c] of o.bands) {
        cx.fillStyle = c;
        cx.fillRect(x, yOf(b), w, yOf(a) - yOf(b));
      }
    else if (S.diff === 'easy')
      for (const k of ORDER) {
        const b = D[k].bp;
        cx.fillStyle = k === 'heart' ? 'rgba(255,216,96,0.4)' : 'rgba(200,200,220,0.18)';
        cx.fillRect(x, yOf(b + 2), w, yOf(b - 2) - yOf(b + 2));
      }
    cx.beginPath();
    cx.rect(x + w * 0.3, y, w * 0.4, h);
    glassy(x + w * 0.32, y, y + h);
    // the quicksilver-red column, glowing hotter as it climbs
    const ty = yOf(clamp(Tn, lo, hi)),
      heat = clamp((Tn - lo) / (hi - lo), 0, 1),
      mc = [224, Math.round(72 + heat * 60), Math.round(72 - heat * 30)];
    cx.fillStyle = rgb(mc);
    cx.fillRect(x + w * 0.35, ty, w * 0.3, y + h - ty);
    cx.beginPath();
    cx.arc(x + w * 0.5, y + h + 6, w * 0.35, 0, Math.PI * 2);
    cx.fill();
    liquorGlow(x + w * 0.5, y + h + 6, w * 0.9, mc, 0.3 + heat * 0.3);
    cx.fillStyle = 'rgba(240,225,190,0.9)';
    cx.font = `${Math.max(9, 10 * s)}px Cinzel, Georgia, serif`;
    cx.textAlign = 'left';
    for (let t = lo; t <= hi; t += tick) {
      const yy = yOf(t);
      cx.fillRect(x + w * 0.7, yy, w * 0.2, 1);
      cx.fillText(t + '°', x + w * 0.95, yy + 4);
    }
    cx.font = `bold ${Math.max(11, 13 * s)}px Cinzel, Georgia, serif`;
    cx.fillStyle = '#ffd860';
    cx.fillText(Tn.toFixed(1) + '°', x, y + h + 34);
  }

  window.ExploreLab = {
    brew,
    RECIPES,
    _m: {
      heatStep,
      heatScore,
      HEAT,
      crystStep,
      crystSeed,
      crystScore,
      CRYST,
      crashN,
      weighScore,
      WEIGH,
      HERBS,
      assayGrains,
      assayMark,
      FLAME,
      ASSAY,
      gradeOf
    },
    T,
    D,
    GRADES,
    REMEDY_SPILL,
    BREW_MIN,
    UNWEAVE_PASS,
    // for tests and sims
    _pH: pHAt,
    _colour: leafColour,
    _score: { titrationScore, distilScore, gradeOf },
    _S: () => S,
    _update: (dt, now) => S && update(dt, now),
    _distil: () => startDistil(),
    _endDistil: () => endDistil()
  };
})();
