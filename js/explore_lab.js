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
  const FAIL_BELOW = 20; // either station below this, and it's muddled whatever the other did
  const BREW_MIN = 90; // game minutes at the bench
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
  function gradeOf(t, d) {
    if (t < FAIL_BELOW || d < FAIL_BELOW) return null;
    const q = (t + d) / 2;
    return GRADES.find(g => q >= g.at) || null;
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
        '"Abandon it? It\'ll be a muddle, then: I can unweave it for you, but the time\'s gone." Tap ✕ again.'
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
    step('Recipe');
    note('');
    say(
      `"The recipe!" ${S.F} slaps a card on the bench. "Two pieces of ${sp}, ground and dissolved: that makes a liquor sharp enough to strip varnish. First we neutralise it, then we distil the heart out of it. Titration, then the alembic. Every chemist in Albra does it this way; most of them just don't know it's magic."`
    );
    ctl(
      `<div class="lb-card"><b>Healing draught</b><ol><li>Titrate the liquor to neutral with lime water: red-leaf turns <span class="lb-sw" style="background:${rgb(leafColour(7))}"></span> violet.</li><li>Distil it, keeping only the heart.</li></ol><small>Your aim makes the grade: Greater, Healing, Lesser, or a muddle.</small></div>` +
        `<button class="ex-btn lb-go" id="lb-go" type="button">Begin the titration</button>`
    );
    $('lb-go').onclick = startTitration;
  }

  // ── 1. titration ──
  function startTitration() {
    S.stage = 'titrate';
    S.tStart = performance.now();
    step('1 · Titration');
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
    say(line + ` (Titration: ${sc})`);
    S.stage = 'between';
    ctl(`<button class="ex-btn lb-go" id="lb-go" type="button">On to the alembic</button>`);
    $('lb-go').onclick = startDistil;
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
    step('2 · The alembic');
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
    finish(false);
  }

  // ── the result ──
  function finish(abandoned) {
    const api = S.api,
      t = abandoned ? 0 : S.tScore || 0,
      d = abandoned ? 0 : S.dScore || 0,
      g = abandoned ? null : gradeOf(t, d),
      item = g ? g.item : 'muddle_' + S.elem;
    S.stage = 'result';
    api.addItem(item, 1);
    api.passTime && api.passTime(BREW_MIN);
    api.save && api.save();
    step('The result');
    note('');
    const sp = S.o.spillName || 'spill',
      rows = abandoned
        ? ''
        : `<table class="lb-res"><tr><td>Titration</td><td>${
            Math.abs(S.tOff) <= 1
              ? 'to the drop'
              : Math.round(Math.abs(S.tOff)) + ' drops ' + (S.tOff < 0 ? 'short' : 'over')
          } (pH ${S.tpH.toFixed(1)})</td><td><b>${t}</b></td></tr>` +
          `<tr><td>Distillation</td><td>${Math.round(S.dYield * 100)}% of the heart, ${Math.round(S.dPure * 100)}% pure${S.mishaps ? `, ${S.mishaps} boil-over${S.mishaps > 1 ? 's' : ''}` : ''}</td><td><b>${d}</b></td></tr></table>`;
    let line;
    if (!g)
      line = abandoned
        ? `You scrape the half-made brew into a bottle. It's cloudy and faintly warm. "A muddle," ${S.F} says kindly. "Bring it to me: I can unweave it back into ${sp}."`
        : `The flask clouds over and settles into something the colour of pond water. "A muddle," ${S.F} sighs. "Nothing lost but the afternoon: I can unweave it back into ${sp}. Again?"`;
    else if (g.item === 'potionGreater')
      line = `It runs clear as a jewel and glows faintly in the bottle. ${S.F} holds it up to the window and goes quiet. "That," he says at last, "is a Greater draught. I've known Masters who couldn't."`;
    else if (g.item === 'potion')
      line = `A good clean draught, warm to hold. "A proper Healing draught," ${S.F} says, corking it. "Any dealer would take that."`;
    else
      line = `It's thin and a bit cloudy, but it's a draught. "Lesser," ${S.F} says. "It'll take the edge off a bad day. Steadier hands next time."`;
    say(line);
    const more = S.o.again && S.o.again();
    ctl(
      `<div class="lb-card lb-got"><b>${esc(api.itemName ? api.itemName(item) : item)}</b>${rows}</div>` +
        (more ? `<button class="ex-btn lb-go" id="lb-again" type="button">Brew another</button>` : '') +
        `<button class="ex-btn" id="lb-done" type="button">Leave the bench</button>`
    );
    const res = { grade: g ? g.item : null, item, t, d, abandoned };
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
  }

  // ── drawing ──
  function draw(now) {
    const W = S.W,
      H = S.H;
    if (!W || !H) return;
    cx.clearRect(0, 0, W, H);
    // the wall and the bench
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2a2230');
    g.addColorStop(1, '#1a1520');
    cx.fillStyle = g;
    cx.fillRect(0, 0, W, H);
    cx.fillStyle = '#5a3d26';
    cx.fillRect(0, H * 0.88, W, H * 0.12);
    cx.fillStyle = '#7a5434';
    cx.fillRect(0, H * 0.88, W, 4);
    if (S.stage === 'intro') drawIntro(W, H, now);
    else if (S.stage === 'titrate' || S.stage === 'between') drawTitration(W, H, now);
    else drawAlembic(W, H, now);
    if (S.soot > 0) {
      cx.fillStyle = `rgba(20,16,14,${S.soot * 0.55})`;
      cx.fillRect(0, 0, W, H);
    }
  }
  function drawIntro(W, H, now) {
    // the spill on a mortar
    const x = W / 2,
      y = H * 0.7,
      r = Math.min(W, H) * 0.14;
    cx.fillStyle = '#6a6470';
    cx.beginPath();
    cx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI);
    cx.fill();
    cx.fillStyle = '#8a8490';
    cx.beginPath();
    cx.ellipse(x, y, r, r * 0.25, 0, 0, Math.PI * 2);
    cx.fill();
    const col = HEART_COL[S.elem] || '#ccc';
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + now / 3000;
      cx.fillStyle = col;
      cx.globalAlpha = 0.6 + 0.4 * Math.sin(now / 400 + i);
      cx.beginPath();
      cx.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.12, r * 0.07, 0, Math.PI * 2);
      cx.fill();
    }
    cx.globalAlpha = 1;
  }
  // a conical flask: centre x, base y, half width w; returns its inner shape for filling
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
  function glass() {
    cx.strokeStyle = 'rgba(220,235,255,0.75)';
    cx.lineWidth = 2;
    cx.stroke();
  }
  function drawTitration(W, H, now) {
    const s = Math.min(W / 420, H / 520),
      bx = W / 2,
      top = H * 0.05,
      bh = H * 0.5,
      bw = Math.max(16, 22 * s),
      yb = H * 0.88,
      fw = 92 * s,
      fh = 150 * s,
      swirl = now < S.swirlUntil ? Math.sin(now / 50) * 0.06 : 0;
    // the stand
    cx.fillStyle = '#3a3a44';
    cx.fillRect(bx - bw * 2.6, top, 6, yb - top);
    cx.fillRect(bx - bw * 2.6, top + bh * 0.3, bw * 2.2, 5);
    // the burette: 0 at the top, 50 at the bottom
    const lvl = top + (S.v / 50) * bh;
    cx.fillStyle = 'rgba(230,240,255,0.35)';
    cx.fillRect(bx - bw / 2, lvl, bw, top + bh - lvl);
    cx.strokeStyle = 'rgba(220,235,255,0.8)';
    cx.lineWidth = 2;
    cx.strokeRect(bx - bw / 2, top, bw, bh);
    cx.fillStyle = 'rgba(230,240,255,0.9)';
    cx.font = `${Math.max(9, 10 * s)}px sans-serif`;
    cx.textAlign = 'right';
    for (let m = 0; m <= 50; m++) {
      const y = top + (m / 50) * bh,
        big = m % 5 === 0;
      cx.fillRect(bx + bw / 2 - (big ? bw * 0.5 : bw * 0.25), y, big ? bw * 0.5 : bw * 0.25, 1);
      if (big && m % 10 === 0) cx.fillText(String(m), bx - bw / 2 - 4, y + 4);
    }
    // the Easy mark: where the endpoint is
    if (S.diff === 'easy') {
      const y = top + (S.veq / 50) * bh;
      cx.fillStyle = '#ffd860';
      cx.fillRect(bx - bw * 0.9, y - 1, bw * 1.8, 3);
    }
    // the meniscus
    cx.fillStyle = 'rgba(255,255,255,0.9)';
    cx.fillRect(bx - bw / 2, lvl - 1, bw, 2);
    // the stopcock and tip
    const tipY = top + bh + 34 * s;
    cx.fillStyle = 'rgba(220,235,255,0.6)';
    cx.fillRect(bx - 3, top + bh, 6, tipY - top - bh);
    cx.fillStyle = S.pouring ? '#7ad88a' : '#c84a3a';
    cx.save();
    cx.translate(bx, top + bh + 12 * s);
    cx.rotate(S.pouring ? 0 : Math.PI / 2);
    cx.fillRect(-12 * s, -3, 24 * s, 6);
    cx.restore();
    // the flask
    cx.save();
    cx.translate(bx, yb);
    cx.rotate(swirl);
    cx.translate(-bx, -yb);
    const bulk = S.v - S.local,
      pH = pHAt(S.Ca, bulk),
      col = leafColour(pH),
      fillTop = yb - fh * 0.42;
    flaskPath(bx, yb, fw, fh);
    cx.save();
    cx.clip();
    cx.fillStyle = rgb(col, 0.88);
    cx.fillRect(bx - fw, fillTop + (swirl ? Math.sin(now / 40) * 3 : 0), fw * 2, yb - fillTop);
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
    cx.restore();
    flaskPath(bx, yb, fw, fh);
    glass();
    cx.restore();
    // falling drops
    const g = 900 * s;
    S.drops = S.drops.filter(d => {
      const t = (now - d.t) / 1000,
        y = tipY + 0.5 * g * t * t;
      if (y > fillTop) return false;
      cx.fillStyle = 'rgba(230,240,255,0.9)';
      cx.beginPath();
      cx.arc(bx, y, d.stream ? 2 : 3, 0, Math.PI * 2);
      cx.fill();
      return true;
    });
    // the pH a chemist would read off the colour (no meter: you judge by eye)
    cx.textAlign = 'left';
  }
  function drawAlembic(W, H, now) {
    const s = Math.min(W / 520, H / 420),
      yb = H * 0.88,
      px = W * 0.28,
      pw = 70 * s,
      ph = 120 * s,
      c = boiling(),
      out = now < S.outUntil,
      fl = out ? 0 : S.flame;
    // the burner and its flame
    cx.fillStyle = '#44404a';
    cx.fillRect(px - 20 * s, yb - 26 * s, 40 * s, 26 * s);
    if (fl > 0) {
      const fh = (14 + fl * 46) * s;
      for (let i = 0; i < 3; i++) {
        const w = (10 - i * 3) * s * (0.8 + fl * 0.6),
          h = fh * (1 - i * 0.25) * (0.9 + 0.1 * Math.sin(now / 60 + i));
        cx.fillStyle = ['#ff7a2a', '#ffb040', '#fff0a0'][i];
        cx.beginPath();
        cx.moveTo(px - w, yb - 26 * s);
        cx.quadraticCurveTo(px, yb - 26 * s - h * 1.4, px + w, yb - 26 * s);
        cx.fill();
      }
    }
    // the pot (a round flask): its contents
    const py = yb - 26 * s - 40 * s - pw * 0.9,
      left = S.pot.heads + S.pot.heart + S.pot.tails,
      full = D.heads.n + D.heart.n + D.tails.n;
    cx.save();
    cx.beginPath();
    cx.arc(px, py, pw, 0, Math.PI * 2);
    cx.clip();
    const ly = py + pw - (left / full) * pw * 1.6;
    cx.fillStyle = 'rgba(150,120,170,0.75)';
    cx.fillRect(px - pw, ly, pw * 2, py + pw - ly);
    // boiling: bubbles, more with the rate; froth rising
    if (S.T >= D[c].bp - 0.5 && fl > 0) {
      for (let i = 0; i < 6 + fl * 14; i++) {
        const bxp = px + Math.sin(i * 7.3 + now / 200) * pw * 0.7,
          byp = ly + ((now / 8 + i * 37) % (py + pw - ly));
        cx.fillStyle = 'rgba(255,255,255,0.5)';
        cx.beginPath();
        cx.arc(bxp, byp, 2 + (i % 3), 0, Math.PI * 2);
        cx.fill();
      }
    }
    if (S.froth > 0.05) {
      cx.fillStyle = `rgba(245,240,230,${0.5 + S.froth * 0.4})`;
      cx.fillRect(px - pw, ly - S.froth * pw * 0.9, pw * 2, S.froth * pw * 0.9);
    }
    cx.restore();
    cx.beginPath();
    cx.arc(px, py, pw, 0, Math.PI * 2);
    glass();
    // the still head and the condenser arm down to the receivers
    const hx = px,
      hy = py - pw - 50 * s,
      ex = W * 0.74,
      ey = yb - 150 * s;
    cx.strokeStyle = 'rgba(220,235,255,0.75)';
    cx.lineWidth = 10 * s;
    cx.lineCap = 'round';
    cx.beginPath();
    cx.moveTo(px, py - pw);
    cx.lineTo(hx, hy);
    cx.lineTo(ex, ey);
    cx.stroke();
    cx.strokeStyle = 'rgba(60,110,150,0.55)';
    cx.lineWidth = 22 * s;
    cx.beginPath();
    cx.moveTo(lerp(hx, ex, 0.25), lerp(hy, ey, 0.25));
    cx.lineTo(lerp(hx, ex, 0.8), lerp(hy, ey, 0.8));
    cx.stroke();
    cx.lineCap = 'butt';
    // the thermometer at the still head
    drawThermo(W * 0.06, H * 0.06, 26 * s, H * 0.62, s);
    // the receivers: slops on the left, the draught on the right
    const rx = { slops: ex - 34 * s, kept: ex + 40 * s };
    for (const k of ['slops', 'kept']) {
      const x = rx[k],
        r = k === 'kept' ? S.kept : S.slops,
        tot = r.heads + r.heart + r.tails,
        w = 30 * s,
        h = 70 * s,
        active = S.into === k;
      // its contents, coloured by what's in it
      flaskPath(x, yb, w, h);
      cx.save();
      cx.clip();
      if (tot > 0) {
        const mix = ORDER.map(f => [hex(colOf(f)), r[f] / tot]),
          cc = [0, 1, 2].map(i => Math.round(mix.reduce((a, [c, p]) => a + c[i] * p, 0))),
          fy = yb - Math.min(1, tot / 22) * h * 0.65;
        cx.fillStyle = rgb(cc, 0.85);
        cx.fillRect(x - w, fy, w * 2, yb - fy);
      }
      cx.restore();
      flaskPath(x, yb, w, h);
      glass();
      if (active) {
        cx.strokeStyle = '#ffd860';
        cx.lineWidth = 2;
        cx.strokeRect(x - w - 4, yb - h - 4, w * 2 + 8, h + 6);
      }
      cx.fillStyle = active ? '#ffd860' : 'rgba(230,230,240,0.7)';
      cx.font = `${Math.max(10, 12 * s)}px sans-serif`;
      cx.textAlign = 'center';
      cx.fillText(k === 'kept' ? 'Draught' : 'Slops', x, yb + 14 * s + 4);
    }
    // the spout over whichever receiver is under it, and drips falling
    const sx = rx[S.into],
      sy = yb - 76 * s;
    cx.strokeStyle = 'rgba(220,235,255,0.75)';
    cx.lineWidth = 6 * s;
    cx.beginPath();
    cx.moveTo(ex, ey);
    cx.lineTo(sx, sy);
    cx.stroke();
    S.falling = S.falling.filter(d => {
      d.y += 4 * s;
      if (sy + d.y > yb - 20 * s) return false;
      cx.fillStyle = colOf(d.k);
      cx.beginPath();
      cx.arc(sx, sy + d.y, 3 * s + 1, 0, Math.PI * 2);
      cx.fill();
      return true;
    });
  }
  function colOf(k) {
    return k === 'heart' ? HEART_COL[S.elem] || '#ffb0d0' : D[k].col;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function drawThermo(x, y, w, h, s) {
    const lo = 20,
      hi = 110,
      yOf = t => y + h - ((t - lo) / (hi - lo)) * h;
    cx.fillStyle = 'rgba(20,18,26,0.7)';
    cx.fillRect(x - 6, y - 8, w + 46 * s, h + 46);
    // Easy: the three fractions' bands
    if (S.diff === 'easy')
      for (const k of ORDER) {
        const b = D[k].bp;
        cx.fillStyle = k === 'heart' ? 'rgba(255,216,96,0.35)' : 'rgba(200,200,220,0.18)';
        cx.fillRect(x, yOf(b + 2), w, yOf(b - 2) - yOf(b + 2));
      }
    cx.strokeStyle = 'rgba(230,240,255,0.8)';
    cx.lineWidth = 2;
    cx.strokeRect(x + w * 0.3, y, w * 0.4, h);
    cx.fillStyle = '#e04848';
    const ty = yOf(clamp(S.T, lo, hi));
    cx.fillRect(x + w * 0.35, ty, w * 0.3, y + h - ty);
    cx.beginPath();
    cx.arc(x + w * 0.5, y + h + 6, w * 0.35, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = 'rgba(230,240,255,0.85)';
    cx.font = `${Math.max(9, 10 * s)}px sans-serif`;
    cx.textAlign = 'left';
    for (let t = 20; t <= 110; t += 10) {
      const yy = yOf(t);
      cx.fillRect(x + w * 0.7, yy, w * 0.2, 1);
      cx.fillText(t + '°', x + w * 0.95, yy + 4);
    }
    cx.font = `bold ${Math.max(11, 13 * s)}px sans-serif`;
    cx.fillText(S.T.toFixed(1) + '°', x, y + h + 32);
  }

  window.ExploreLab = {
    brew,
    T,
    D,
    GRADES,
    BREW_MIN,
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
