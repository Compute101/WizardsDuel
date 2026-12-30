// ═══════════════════════════════════════════════════════════════════════
// THE OSSUARY CRUSADE? (screen). Rules live in js/catacomb_engine.js; design in docs/catacomb-design.md.
// ⚰ Ossuary Crusade in the title screen's Test menu opens it. Top-down only. Everything is drawn on a
// canvas as a stand-in until the art arrives: each piece's real file is in js/placeholders.js (ids cc_*)
// and is used as soon as it's there (prompts in docs/art-prompts.md, "The Ossuary Crusade").
// Choices remembered on the device (localStorage wd-catacomb: your wizard, the mission, best scores).
// ═══════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const E = window.CatacombEngine;
  const $ = id => document.getElementById(id);
  const SAVE = 'wd-catacomb';
  const PH = () => window.Placeholders || null;
  const STEP = 0.05; // the engine's step, s
  const MIN_TILE = 26; // on a small screen the map opens zoomed in, at least this many px a tile

  // the art each stand-in waits for (js/placeholders.js)
  const ART = {
    star: 'cc_knight_top',
    preceptor: 'cc_mary_top',
    censer: 'cc_censer_top',
    confessor: 'cc_confessor_top',
    shade: 'cc_shade_top',
    wailer: 'cc_wailer_top',
    villager: 'cc_villager_top',
    plate: 'cc_plate'
  };
  const ART_IDS = Object.values(ART).concat([
    'cc_tiles',
    'cc_loading',
    'cc_cuthwin',
    'cc_ysmay',
    'cc_halloran',
    'cc_aveline'
  ]);
  // faces standing in for the Order's knights' armoured portraits
  const FACE_STANDIN = {
    cc_cuthwin: 'knight',
    cc_ysmay: 'soldier',
    cc_halloran: 'halberdier',
    cc_aveline: 'archer'
  };
  const TRIM = { preceptor: '#e2b84c', star: '#6f8ff0', censer: '#d07a3a' };
  const NOT_YOU = { mary: 1, daveron: 1 }; // Mary is in the lance already; Daveron isn't in this one

  let S = null,
    chars = null,
    raf = 0,
    last = 0,
    paused = false,
    running = false,
    hudSig = '',
    ordersSig = '',
    toastT = 0;
  const ui = { sel: 'you', mode: null, follow: true, panX: 0, panY: 0 };
  const view = { zoom: 1, cx: 0, cy: 0 };
  let prefs = loadPrefs();
  let cv,
    cx,
    cw = 0,
    ch = 0,
    dpr = 1,
    mapCv = null,
    shake = 0;
  const fx = [];
  const imgs = {};

  function loadPrefs() {
    try {
      return Object.assign(
        { key: 'eldrin', mission: 0, best: {} },
        JSON.parse(localStorage.getItem(SAVE) || '{}')
      );
    } catch (e) {
      return { key: 'eldrin', mission: 0, best: {} };
    }
  }
  function savePrefs() {
    try {
      localStorage.setItem(SAVE, JSON.stringify(prefs));
    } catch (e) {}
  }

  // ── Art: the real file once it's there (js/placeholders.js), else null and the canvas stand-in ──
  function art(id) {
    const P = PH();
    const f = P && P.real(id);
    if (!f) return null;
    if (!imgs[f]) {
      imgs[f] = new Image();
      imgs[f].src = f;
    }
    return imgs[f].complete && imgs[f].naturalWidth ? imgs[f] : null;
  }
  function faceSrc(face) {
    const P = PH();
    if (face && face.startsWith('cc_'))
      return (P && P.realFace(face)) || 'portraits/small/' + FACE_STANDIN[face] + '.jpg';
    return 'portraits/small/' + (face || 'eldrin') + '.jpg';
  }
  const titleCase = s => (s || '').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  const charName = key => (chars && chars[key] ? titleCase(chars[key].name) : titleCase(key));

  // ── The screen ──
  function build() {
    const d = document.createElement('div');
    d.id = 'cc-screen';
    d.className = 'cc';
    d.innerHTML = `
      <div class="cc-top">
        <div class="cc-title">✸ The Ossuary Crusade<span id="cc-mname"></span></div>
        <div class="cc-goal" id="cc-goal"></div>
        <div class="cc-still" title="The Stillness: stop the world to give orders. It drains while stopped and refills slowly while time runs.">
          Stillness <div class="cc-still-bar" id="cc-still"><i></i></div>
        </div>
        <div class="cc-top-btns">
          <button class="cc-btn cc-pause" id="cc-pause" title="Stop or start time (Space)">⏸</button>
          <button class="cc-btn" id="cc-help-btn" title="How to play">?</button>
          <button class="cc-btn" id="cc-close" title="Back to the title screen">✕</button>
        </div>
      </div>
      <div class="cc-main" id="cc-main">
        <canvas id="cc-map"></canvas>
        <div class="cc-paused-tag">✸ STILLNESS ✸</div>
        <div class="cc-toast" id="cc-toast"></div>
        <div class="cc-panel cc-setup-bg" id="cc-setup" hidden></div>
        <div class="cc-panel" id="cc-brief" hidden></div>
        <div class="cc-panel" id="cc-end" hidden></div>
        <div class="cc-panel" id="cc-help" hidden></div>
      </div>
      <div class="cc-orders" id="cc-orders"></div>
      <div class="cc-squad" id="cc-squad"></div>`;
    document.body.appendChild(d);
    cv = $('cc-map');
    cx = cv.getContext('2d');
    $('cc-close').onclick = close;
    $('cc-pause').onclick = togglePause;
    $('cc-help-btn').onclick = showHelp;
    setupInput();
    new ResizeObserver(resize).observe($('cc-main'));
    window.addEventListener('keydown', onKey);
  }
  const isOpen = () => {
    const d = $('cc-screen');
    return !!(d && d.classList.contains('active'));
  };

  async function open() {
    if (!$('cc-screen')) build();
    $('cc-screen').classList.add('active');
    if (window.Explore && Explore.titleMusic)
      try {
        Explore.titleMusic();
      } catch (e) {}
    if (PH())
      PH()
        .probe(ART_IDS)
        .then(() => (mapCv = null));
    if (!chars)
      try {
        chars = await (await fetch('characters.json', { cache: 'no-cache' })).json();
      } catch (e) {
        chars = {};
      }
    resize();
    showSetup();
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function close() {
    running = false;
    setPaused(false);
    cancelAnimationFrame(raf);
    raf = 0;
    $('cc-screen').classList.remove('active');
    if (window.Explore && Explore.titleMusic)
      try {
        Explore.titleMusic();
      } catch (e) {}
  }

  // ── Setup: your wizard and the mission ──
  function showSetup() {
    running = false;
    setPaused(false);
    ['cc-brief', 'cc-end', 'cc-help'].forEach(id => ($(id).hidden = true));
    const p = $('cc-setup');
    const P = PH();
    const bg = P && P.real('cc_loading');
    p.style.backgroundImage = bg
      ? `linear-gradient(rgba(4,4,8,.6),rgba(4,4,8,.85)),url(${bg})`
      : 'radial-gradient(circle at 50% 30%, #1d2238, #050508 70%)';
    const keys = Object.keys(chars || {}).filter(k => !NOT_YOU[k]);
    if (!keys.includes(prefs.key)) prefs.key = keys[0] || 'eldrin';
    p.innerHTML = `<div class="cc-sheet">
      <h2>✸ The Order of the Shooting Star</h2>
      <p>The Lumen Hierarchy didn't ask Barrowcourt's leave. A lance of five Star-Knights in reliquary plate
      is folded by the Translation into the catacombs under the Gravemarches, to lay the Unquiet: the souls
      the necromancers can't bind. You are the fifth, the lance's Confessor. Mary the Devoted leads.</p>
      <h3>Who's inside your plate</h3>
      <div class="cc-wiz">${keys
        .map(
          k =>
            `<button data-k="${k}" class="${k === prefs.key ? 'on' : ''}"><img src="${faceSrc(k)}" alt="">${charName(k)}</button>`
        )
        .join('')}</div>
      <h3>Mission</h3>
      <div class="cc-missions">${E.MISSIONS.map(
        (m, i) =>
          `<button data-m="${i}" class="${i === prefs.mission ? 'on' : ''}">${i + 1}. ${m.name}<small>${m.goal}${
            prefs.best[m.id] ? ' · best ' + prefs.best[m.id] : ''
          }</small></button>`
      ).join('')}</div>
      <div class="row"><button class="cc-btn big" id="cc-go">✸ Translate the lance</button>
      <button class="cc-btn" id="cc-setup-help">How to play</button></div>
    </div>`;
    p.hidden = false;
    p.querySelectorAll('[data-k]').forEach(
      b =>
        (b.onclick = () => {
          prefs.key = b.dataset.k;
          p.querySelectorAll('[data-k]').forEach(o => o.classList.toggle('on', o === b));
        })
    );
    p.querySelectorAll('[data-m]').forEach(
      b =>
        (b.onclick = () => {
          prefs.mission = +b.dataset.m;
          p.querySelectorAll('[data-m]').forEach(o => o.classList.toggle('on', o === b));
        })
    );
    $('cc-go').onclick = () => {
      savePrefs();
      start(prefs.mission);
    };
    $('cc-setup-help').onclick = showHelp;
  }

  function start(mi) {
    S = E.newGame(mi, { youKey: prefs.key, youName: charName(prefs.key) });
    mapCv = null;
    fx.length = 0;
    ui.sel = 'you';
    ui.mode = null;
    ui.follow = true;
    hudSig = ordersSig = '';
    $('cc-mname').textContent = '· ' + (mi + 1) + '. ' + S.M.name;
    $('cc-setup').hidden = true;
    $('cc-end').hidden = true;
    fitView(true);
    buildSquad();
    // the landing's notes are shown as the briefing closes, not now
    const early = S.fx.splice(0);
    showBrief(() => {
      for (const e of early) handle(e);
      running = true;
    });
  }

  function showBrief(go) {
    const p = $('cc-brief');
    p.innerHTML = `<div class="cc-sheet">
      <div class="cc-brief"><div class="cc-helm"><img src="${faceSrc(leadFace())}" alt=""><span class="star">✸</span></div>
      <div><h2>${S.M.name}</h2><p><i>${
        S.M.act === 2 ? "You, the lance's Sergeant, to the lance" : 'Mary the Devoted, Preceptor'
      }:</i> "${S.M.brief}"</p>
      <p><b>Goal:</b> ${S.M.goal}</p></div></div>
      <div class="row"><button class="cc-btn big" id="cc-begin">Begin</button></div></div>`;
    p.hidden = false;
    $('cc-begin').onclick = () => {
      p.hidden = true;
      go();
    };
  }

  function showEnd() {
    running = false;
    setPaused(false);
    const r = S.result;
    const M = S.M;
    let best = '';
    if (r.won && r.score > (prefs.best[M.id] || 0)) {
      prefs.best[M.id] = r.score;
      savePrefs();
      best = ' (a new best)';
    }
    const next = r.won && S.mission + 1 < E.MISSIONS.length;
    const p = $('cc-end');
    p.innerHTML = `<div class="cc-sheet">
      <h2>${r.won ? '✸ The lance comes home' : '✝ The mission fails'}</h2>
      <p>${r.text}</p>
      <div class="cc-stats">
        <span>Time</span><b>${fmtTime(r.time)}</b>
        <span>Ghosts laid</span><b>${r.laid}</b>
        <span>Knights lost</span><b>${r.lost}</b>
        ${r.folk ? `<span>Villagers saved</span><b>${r.saved} / ${r.folk}</b>` : ''}
        <span>Stillness left</span><b>${r.still}</b>
        ${r.won ? `<span>Score</span><b>${r.score}${best}</b>` : ''}
      </div>
      <div class="row">
        ${next ? '<button class="cc-btn big" id="cc-next">Next mission ▸</button>' : ''}
        <button class="cc-btn" id="cc-again">↺ Try again</button>
        <button class="cc-btn" id="cc-choose">Choose a mission</button>
      </div></div>`;
    p.hidden = false;
    if (next)
      $('cc-next').onclick = () => {
        prefs.mission = S.mission + 1;
        savePrefs();
        start(prefs.mission);
      };
    $('cc-again').onclick = () => start(S.mission);
    $('cc-choose').onclick = showSetup;
  }

  function showHelp() {
    const p = $('cc-help');
    const was = paused;
    if (running && !paused) setPaused(true, true);
    p.innerHTML = `<div class="cc-sheet cc-help">
      <h2>How to play</h2>
      <p>Real time, with a pause you pay for. Five knights in plate: slow to walk and slow to turn, deadly at range.
      The Unquiet are fast and only dangerous up close. Keep them at the end of a staff.</p>
      <h3>Orders</h3>
      <ul>
        <li><b>Select</b> a knight: tap him on the map or his card below (or keys 1–5).</li>
        <li><b>Move:</b> tap a floor tile. He walks there, turning first if he must.</li>
        <li><b>Face:</b> the arrow pad (or the arrow keys). A knight walking takes the facing when he gets there.
        Tap a ghost to face it.</li>
        <li><b>Vigil</b> 👁: he holds still and fires the moment something enters his light (a little less carefully).</li>
        <li>Knights fire on their own at anything ahead of them in their light. They can't shoot through a brother.</li>
        <li><b>Bearing down:</b> each shot fired without moving or turning is surer than the last.</li>
        <li><b>Stillness</b> ⏸ (Space): stops the world so you can give everyone orders. It drains while stopped and
        refills slowly; run it dry and you can't stop again until it's back to a third.</li>
      </ul>
      <h3>The Unquiet</h3>
      <ul>
        <li>Pale pulses are <b>cold spots</b> the Preceptor's Reliquary feels anywhere in the catacomb (none if
        she falls): a shade or three, or nothing at all. They rise up the grave shafts. Light shows what they are.</li>
        <li>A ghost touching a knight from the front is a fair fight; from the side or behind it usually wins.
        Plate takes ${E.N.KNIGHT_HP} touches (Mary ${E.N.PRECEPTOR_HP}).</li>
        <li><b>Wailers</b> (violet, open-mouthed) hang back and cry. Every knight within ${E.N.WAILER.range} tiles
        who it can see shakes for ${E.N.WAILER.secs} s (his shots go wild) and the Stillness thins. Tap a ghost
        to face it and <b>mark</b> it: he shoots the marked one first.</li>
        <li>They keep to the passages and avoid the light when they can go round. (In some catacombs they seep
        slowly through <b>ossuary walls</b>, the bone niches; the briefing will warn you.)</li>
      </ul>
      <h3>Specials</h3>
      <ul>
        <li><b>Holy Fire</b> 🔥 (Brother Halloran, ${E.N.CENSER.charges} a mission): tap a tile within ${E.N.CENSER.range};
        it and the tiles round it burn for ${E.N.CENSER.burn} s. Ghosts burn in it, and it lights the dark.</li>
        <li><b>Radiant</b> ✸ (Mary, once): lights everything within ${E.N.RADIANT.radius} tiles of her for ${E.N.RADIANT.secs} s.</li>
        <li><b>Rally</b> 🙏 (Mary, once): the Stillness is full again.</li>
      </ul>
      <p><b>Braziers</b> (the Lamplit Way): stand a knight beside one, still and with nothing ahead of him to
      shoot, and he kindles it (${E.N.KINDLE} s; the Censer-bearer ${E.N.KINDLE_CENSER} s). A kindled brazier
      lights its hall for good, nothing rises from a shaft in its light, and it mends a touch of plate for
      every knight standing in it.</p>
      <p><b>Doors and seals</b> (the Sealed Ossuary): tap a doorway (dashed gold) and the selected knight walks to
      its side and seals it (${E.N.SEAL} s). He stops to fight anything ahead of him and goes back to it, and nothing
      can be standing in the doorway while the seal goes on. A sealed door holds every ghost. The lance carries only a
      few seals. Holy Fire on a <b>cracked roof</b> (dashed orange) brings it down and closes that way for good. A
      way that can't be closed can be <b>held</b>: a knight beside it, the doorway in his light, for
      ${E.N.HOLD_WAY} s.</p>
      <p><b>Villagers</b> (Bells for the Living, Act II, where you lead the lance and carry the Reliquary and Rally):
      walk a knight near them and they come out and follow him, at half a knight's pace. They take no orders. A
      ghost within ${E.N.FOLK.fear} tiles makes them panic and run, and a ghost's touch kills one, so keep the
      staves between. A knight can edge past one in a passage. One left with nobody near waits (?) until a knight
      comes back. Once they're on the landing they're safe.</p>
      <p>You are the one the lance can't lose: if you fall, the mission fails. At the end the Translation takes home
      only the knights standing on the anchor (the gold floor; on the Lamplit Way, the landing).</p>
      <div class="row"><button class="cc-btn big" id="cc-help-ok">Back</button></div></div>`;
    p.hidden = false;
    $('cc-help-ok').onclick = () => {
      p.hidden = true;
      if (running && !was) setPaused(false);
    };
  }

  // ── The squad bar and the orders ──
  function buildSquad() {
    $('cc-squad').innerHTML = S.knights
      .map(
        (k, i) => `<div class="cc-card" data-id="${k.id}" title="${k.name}, ${k.title} (${i + 1})">
        <div class="cc-helm"><img src="${faceSrc(k.face)}" alt=""><span class="star">✸</span></div>
        <div class="nm">${k.name}</div><div class="cc-pips"></div><div class="st"></div></div>`
      )
      .join('');
    $('cc-squad')
      .querySelectorAll('.cc-card')
      .forEach(c => (c.onclick = () => select(c.dataset.id, true)));
  }
  function stateOf(k) {
    if (k.home) return 'home';
    if (!k.alive) return k.lost ? 'left behind' : 'fallen';
    if (k.script) return 'holds the door';
    if (k.seal) return k.seal.paused ? 'sealing (fighting)' : 'sealing';
    if (k.mv || k.path.length) return 'walking';
    if (S.folk && S.folk.some(f => f.lead === k.id && f.state === 'follow'))
      return S.folk.filter(f => f.lead === k.id && f.state === 'follow').length + ' following him';
    if (k.turn) return 'turning';
    if (k.vigil) return '👁 vigil';
    if (k.target != null) return 'firing';
    return 'facing ' + E.DIR_NAME[k.dir];
  }
  function updateSquad() {
    for (const k of S.knights) {
      const c = document.querySelector('.cc-card[data-id="' + k.id + '"]');
      if (!c) continue;
      c.classList.toggle('sel', ui.sel === k.id);
      c.classList.toggle('dead', !k.alive);
      c.classList.toggle('home', !!k.home);
      const pips = Array.from(
        { length: k.max },
        (_, i) => `<i class="${i < k.hp && k.alive ? '' : 'gone'}"></i>`
      ).join('');
      const pe = c.querySelector('.cc-pips');
      if (pe.innerHTML !== pips) pe.innerHTML = pips;
      const st = stateOf(k);
      const se = c.querySelector('.st');
      if (se.textContent !== st) se.textContent = st;
    }
  }
  function select(id, jump) {
    const k = S && S.knights.find(k => k.id === id);
    if (!k || !k.alive || k.home) return;
    ui.sel = id;
    ui.mode = null;
    if (jump) ui.follow = true;
    ordersSig = '';
  }
  const selected = () => S && S.knights.find(k => k.id === ui.sel && k.alive && !k.home);
  function renderOrders() {
    const k = selected();
    const sig = k
      ? [k.id, k.vigil, k.charges, k.radiant, k.rally, ui.mode, S.phase, k.script, S.seals].join('|')
      : 'none' + (S ? S.phase : '');
    if (sig === ordersSig) return;
    ordersSig = sig;
    const o = $('cc-orders');
    if (!k) {
      o.innerHTML = '<span class="cc-hint">Tap a knight to give him orders.</span>';
      return;
    }
    if (k.script) {
      o.innerHTML = `<span class="who">${k.name}</span><span class="cc-hint">She holds the door alone and takes no orders now. Get the others home.</span>`;
      return;
    }
    let h = `<span class="who">${k.name}</span>
      <div class="cc-face-pad">
        <button class="cc-btn n" data-f="0" title="Face north">↑</button>
        <button class="cc-btn w" data-f="3" title="Face west">←</button>
        <button class="cc-btn s" data-f="2" title="Face south">↓</button>
        <button class="cc-btn e" data-f="1" title="Face east">→</button>
      </div>`;
    if (k.role !== 'censer')
      h += `<button class="cc-btn ${k.vigil ? 'on' : ''}" data-o="vigil" title="Hold Vigil (V)">👁 Vigil</button>`;
    h += `<button class="cc-btn" data-o="stop" title="Stop where he is">✋ Halt</button>`;
    if (k.role === 'censer')
      h += `<button class="cc-btn ${ui.mode === 'holyfire' ? 'on' : ''}" data-o="holyfire" ${
        k.charges ? '' : 'disabled'
      } title="Holy Fire (H): then tap a tile">🔥 Holy Fire (${k.charges})</button>`;
    if (k.role === 'preceptor')
      h += `<button class="cc-btn" data-o="radiant" ${k.radiant ? '' : 'disabled'} title="Once a mission">✸ Radiant</button>`;
    if (k.role === 'preceptor' || (k.id === 'you' && S.M.act === 2))
      h += `<button class="cc-btn" data-o="rally" ${k.rally ? '' : 'disabled'} title="Once a mission">🙏 Rally</button>`;
    h += `<span class="cc-hint">${
      ui.mode === 'holyfire'
        ? 'Tap a tile within ' + E.N.CENSER.range + ' that he can see to set it burning.'
        : 'Tap the floor to walk there · tap a ghost to face and mark it · the pad turns him.' +
          (S.ways && S.ways.length && S.translateAt == null
            ? ' Tap a doorway (dashed gold) to seal it: ' +
              S.seals +
              ' seal' +
              (S.seals === 1 ? '' : 's') +
              ' left.'
            : '')
    }</span>`;
    o.innerHTML = h;
    o.querySelectorAll('[data-f]').forEach(
      b => (b.onclick = () => E.order(S, k.id, { type: 'face', dir: +b.dataset.f }))
    );
    o.querySelectorAll('[data-o]').forEach(
      b =>
        (b.onclick = () => {
          const t = b.dataset.o;
          if (t === 'holyfire') ui.mode = ui.mode === 'holyfire' ? null : 'holyfire';
          else E.order(S, k.id, { type: t });
          ordersSig = '';
        })
    );
  }
  const fmtTime = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function updateHud() {
    let goal;
    if (S.translateAt != null) {
      const left = Math.max(0, S.translateAt - S.t);
      goal = `✸ The Translation opens in <b>${Math.ceil(left)} s</b>: ${
        S.M.kind === 'light' || S.M.kind === 'ward' || S.M.kind === 'rescue'
          ? 'back to the landing'
          : 'onto the gold floor'
      }, everyone!`;
    } else if (S.M.kind === 'ward') {
      const sl = E.living(S).find(k => k.seal);
      const w = S.closed === S.ways.length - 1 && S.ways.find(w => !w.closed);
      goal = `Close the ways out: <b>${S.closed}</b> / ${S.ways.length} · seals left <b>${S.seals}</b>${
        sl ? ' · ' + sl.name + (sl.seal.paused ? ' stops to fight' : ' is sealing') : ''
      }${w && w.held ? ' · holding the last: <b>' + Math.ceil(E.N.HOLD_WAY - w.held) + ' s</b>' : ''}`;
    } else if (S.M.kind === 'rescue') {
      const dead = S.folk.filter(f => f.state === 'dead').length;
      const panic = S.folk.filter(f => f.state === 'panic').length;
      const lost = S.folk.filter(f => f.state === 'wait').length;
      goal = S.found
        ? `Villagers safe: <b>${S.saved}</b> / ${S.M.need}${dead ? ' · ' + dead + ' lost' : ''}${
            panic ? ' · <span style="color:#ffb0b0">' + panic + ' panicking</span>' : ''
          }${lost ? ' · ' + lost + ' left behind: go back for them' : ''}`
        : 'Find the villagers in the chapel crypt (north).';
    } else if (S.M.kind === 'reach') goal = 'Reach the shrine (✸ on the gold floor) with any knight.';
    else if (S.M.kind === 'light') {
      const kin = E.living(S).find(k => k.kindle);
      goal = `Kindle the braziers: <b>${S.kindled}</b> / ${S.braziers.length}${
        kin ? ' · ' + kin.name + ' is kindling one' : ''
      }`;
    } else {
      const inside = E.living(S).some(k => E.inAnchor(S, k));
      goal = `Hold the crossing: <b>${fmtTime(S.held)}</b> / ${fmtTime(S.M.hold)}${
        inside ? '' : ' · <span style="color:#ffb0b0">no knight in it</span>'
      }`;
    }
    const sig = goal + Math.round(S.still) + S.stillDry + paused;
    if (sig === hudSig) return;
    hudSig = sig;
    $('cc-goal').innerHTML = goal;
    const bar = $('cc-still');
    bar.firstElementChild.style.width = (100 * S.still) / E.N.STILL_MAX + '%';
    bar.classList.toggle('dry', S.stillDry);
    $('cc-pause').textContent = paused ? '▶' : '⏸';
    $('cc-pause').classList.toggle('on', paused);
  }

  // ── The Stillness ──
  function setPaused(on, quiet) {
    paused = !!on;
    const d = $('cc-screen');
    if (d) d.classList.toggle('paused', paused);
    hudSig = '';
    if (on && !quiet) toast('The world holds still. Give your orders.', '');
  }
  function togglePause() {
    if (!S || !running) return;
    if (paused) return setPaused(false);
    if (!E.canPause(S)) return toast('The Stillness is spent. It must refill to a third first.', 'bad');
    setPaused(true);
  }

  // ── Messages ──
  function toast(text, kind) {
    const t = $('cc-toast');
    t.textContent = text;
    t.className = 'cc-toast show ' + (kind || '');
    toastT = performance.now() + 2200 + text.length * 35;
  }
  // who speaks for the lance: Mary in Act I, you from Act II
  const leadFace = () => (S && S.M.act === 2 ? S.knights.find(k => k.id === 'you').face : 'mary');
  function moment(face, text, kind) {
    const m = document.createElement('div');
    m.className = 'cc-moment ' + (kind || '');
    m.innerHTML = `<div class="cc-helm"><img src="${faceSrc(face)}" alt=""><span class="star">✸</span></div><p>${text}</p>`;
    $('cc-main').appendChild(m);
    setTimeout(() => m.remove(), 2900);
  }

  // ── Engine events → effects ──
  function handle(e) {
    const now = performance.now();
    const add = o => fx.push(Object.assign({ t0: now }, o));
    switch (e.type) {
      case 'note':
        toast(e.text, e.kind);
        break;
      case 'shot':
        add({
          type: 'shot',
          x0: e.x0,
          y0: e.y0,
          x1: e.x1,
          y1: e.y1,
          hit: e.hit,
          dur: 260,
          jit: Math.random() - 0.5
        });
        break;
      case 'laid':
        add({ type: 'laid', x: e.x, y: e.y, how: e.how, dur: 900 });
        break;
      case 'touch':
        add({ type: 'touch', x: e.x, y: e.y, dur: 500 });
        shake = Math.max(shake, 6);
        flashCard(e.id);
        if (navigator.vibrate)
          try {
            navigator.vibrate(60);
          } catch (er) {}
        break;
      case 'parry':
        add({ type: 'parry', x: e.x, y: e.y, dur: 400 });
        break;
      case 'reveal':
        add({ type: 'ring', x: e.x, y: e.y, col: '200,230,220', r: 1.6, dur: 600 });
        break;
      case 'falsechill':
        add({ type: 'mist', x: e.x, y: e.y, dur: 1200 });
        break;
      case 'radiant':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,230,150', r: E.N.RADIANT.radius, dur: 900 });
        break;
      case 'rally':
        add({ type: 'motes', x: e.x, y: e.y, dur: 1400 });
        break;
      case 'holyfire':
        add({ type: 'arc', x0: e.from[0], y0: e.from[1], x1: e.x, y1: e.y, dur: 350 });
        break;
      case 'fall': {
        const k = S.knights.find(k => k.id === e.id);
        add({ type: 'ring', x: e.x, y: e.y, col: '255,90,110', r: 1.4, dur: 900 });
        shake = Math.max(shake, 10);
        if (k) moment(k.face, k.id === 'you' ? 'You fall.' : k.name + ' falls.', '');
        if (ui.sel === e.id) {
          const n = E.living(S)[0];
          if (n) select(n.id);
        }
        break;
      }
      case 'kindling':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,200,120', r: 0.8, dur: 500 });
        break;
      case 'kindle':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,190,100', r: E.N.BRAZIER_R, dur: 1100 });
        add({ type: 'motes', x: e.x, y: e.y, dur: 1400 });
        break;
      case 'wail':
        add({ type: 'ring', x: e.x, y: e.y, col: '200,160,255', r: E.N.WAILER.range, dur: 900 });
        add({ type: 'ring', x: e.x, y: e.y, col: '230,200,255', r: E.N.WAILER.range * 0.6, dur: 700 });
        shake = Math.max(shake, 4);
        for (const id of e.ids || []) flashCard(id);
        break;
      case 'landing':
        add({ type: 'glyphs', where: 'landing', dur: 2000 });
        break;
      case 'found':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,230,170', r: 3, dur: 1100 });
        moment(leadFace(), 'There they are! Stay close behind us, and keep your heads down.', 'good');
        break;
      case 'panic':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,150,120', r: 0.9, dur: 500 });
        break;
      case 'folkdie':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,90,110', r: 1.2, dur: 900 });
        shake = Math.max(shake, 5);
        break;
      case 'folksafe':
        add({ type: 'ring', x: e.x, y: e.y, col: '150,190,255', r: 1, dur: 800 });
        break;
      case 'sealing':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,220,140', r: 0.8, dur: 500 });
        break;
      case 'seal':
        mapCv = null;
        add({ type: 'ring', x: e.x, y: e.y, col: '255,215,120', r: 1.6, dur: 900 });
        add({ type: 'motes', x: e.x, y: e.y, dur: 1200 });
        break;
      case 'rooffall':
        mapCv = null;
        add({ type: 'ring', x: e.x, y: e.y, col: '200,180,150', r: 2.2, dur: 900 });
        add({ type: 'mist', x: e.x, y: e.y, dur: 1600 });
        shake = Math.max(shake, 14);
        break;
      case 'handover':
        add({ type: 'ring', x: e.x, y: e.y, col: '255,230,150', r: 2, dur: 1200 });
        moment(
          'mary',
          "Take the Reliquary, sergeant. I'll hold the door. Get them home. (Mary holds alone; the Reliquary is yours now.)",
          'good'
        );
        ordersSig = '';
        if (ui.sel === 'mary') select('you');
        break;
      case 'shrine':
        moment(
          leadFace(),
          S.M.kind === 'light'
            ? 'All six burn! The Translation opens on the landing: back to the blue glyphs!'
            : S.M.kind === 'ward'
              ? 'The ossuary is shut! The Translation opens on the landing: back to the blue glyphs!'
              : S.M.kind === 'rescue'
                ? 'Enough of them are safe. The Translation opens on the landing: everyone in!'
                : 'The Translation is called. Get onto the gold floor!',
          'good'
        );
        break;
      case 'translate':
        add({ type: 'glyphs', where: 'anchor', dur: 1500 });
        break;
      case 'end':
        setTimeout(showEnd, 1600);
        break;
    }
  }
  function flashCard(id) {
    const c = document.querySelector('.cc-card[data-id="' + id + '"]');
    if (!c) return;
    c.classList.remove('hurt');
    void c.offsetWidth;
    c.classList.add('hurt');
  }

  // ── The loop ──
  let acc = 0;
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!isOpen()) return;
    const dt = Math.min(0.1, (ts - last) / 1000);
    last = ts;
    if (S && running && S.phase === 'play') {
      if (paused) {
        if (!E.pauseTick(S, dt)) setPaused(false);
      } else {
        acc += dt;
        while (acc >= STEP) {
          E.step(S, STEP);
          acc -= STEP;
        }
      }
    }
    if (S) {
      for (const e of S.fx.splice(0)) handle(e);
      if (running || S.phase !== 'play') {
        updateHud();
        updateSquad();
      }
      renderOrders();
    }
    if (performance.now() > toastT) $('cc-toast').classList.remove('show');
    draw(dt);
  }

  // ── The view ──
  function resize() {
    const m = $('cc-main');
    if (!m || !cv) return;
    const r = m.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = r.width;
    ch = r.height;
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    if (S) fitView(false);
  }
  const baseTile = () => (S ? Math.min(cw / S.W, ch / S.H) : 20);
  const tileSize = () => baseTile() * view.zoom;
  function fitView(reset) {
    if (!S || !cw) return;
    const b = baseTile();
    if (reset) {
      view.zoom = Math.max(1, MIN_TILE / b);
      const you = S.knights[0];
      view.cx = view.zoom > 1 ? you.x + 0.5 : S.W / 2;
      view.cy = view.zoom > 1 ? you.y + 0.5 : S.H / 2;
    }
    clampView();
  }
  function clampView() {
    const ts = tileSize();
    const hw = cw / 2 / ts,
      hh = ch / 2 / ts;
    view.cx = S.W / 2 <= hw ? S.W / 2 : Math.max(hw, Math.min(S.W - hw, view.cx));
    view.cy = S.H / 2 <= hh ? S.H / 2 : Math.max(hh, Math.min(S.H - hh, view.cy));
  }
  const toScreen = (x, y) => {
    const ts = tileSize();
    return [(x - view.cx) * ts + cw / 2, (y - view.cy) * ts + ch / 2];
  };
  const toTile = (px, py) => {
    const ts = tileSize();
    return [Math.floor((px - cw / 2) / ts + view.cx), Math.floor((py - ch / 2) / ts + view.cy)];
  };
  function zoomAt(f, px, py) {
    const before = toTile(px, py);
    const ts0 = tileSize();
    const fx0 = (px - cw / 2) / ts0 + view.cx,
      fy0 = (py - ch / 2) / ts0 + view.cy;
    view.zoom = Math.max(1, Math.min(4, view.zoom * f));
    const ts = tileSize();
    view.cx = fx0 - (px - cw / 2) / ts;
    view.cy = fy0 - (py - ch / 2) / ts;
    clampView();
    return before;
  }

  // ── Input ──
  function setupInput() {
    const ptrs = new Map();
    let down = null,
      pinch = null;
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (ptrs.size === 1) down = { x: e.offsetX, y: e.offsetY, cx: view.cx, cy: view.cy, moved: false };
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: view.zoom };
        if (down) down.moved = true;
      }
    });
    cv.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (pinch && ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        zoomAt((pinch.z * (d / pinch.d)) / view.zoom, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        ui.follow = false;
        return;
      }
      if (!down) return;
      const dx = e.offsetX - down.x,
        dy = e.offsetY - down.y;
      if (!down.moved && Math.hypot(dx, dy) > 8) down.moved = true;
      if (down.moved && S) {
        const ts = tileSize();
        view.cx = down.cx - dx / ts;
        view.cy = down.cy - dy / ts;
        clampView();
        ui.follow = false;
      }
    });
    const up = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = null;
      if (down && !down.moved && ptrs.size === 0) tap(e.offsetX, e.offsetY);
      if (ptrs.size === 0) down = null;
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', e => {
      ptrs.delete(e.pointerId);
      down = null;
      pinch = null;
    });
    cv.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY);
        ui.follow = false;
      },
      { passive: false }
    );
  }
  function tap(px, py) {
    if (!S || !running || S.phase !== 'play') return;
    const [x, y] = toTile(px, py);
    const k = selected();
    if (ui.mode === 'holyfire' && k) {
      if (E.order(S, k.id, { type: 'holyfire', x, y })) ui.mode = null;
      else toast('Holy Fire needs a tile within ' + E.N.CENSER.range + ' that he can see.', 'bad');
      ordersSig = '';
      return;
    }
    const o = E.knightAt(S, x, y);
    if (o) return select(o.id, false);
    if (!k) return;
    const w = E.wayAt(S, x, y);
    if (w && !w.closed && !E.ghostAt(S, x, y)) {
      if (!S.seals)
        toast('No seals left. Bring the cracked roof down with Holy Fire, or hold the way.', 'bad');
      else if (E.order(S, k.id, { type: 'seal', x, y })) {
        fx.push({ type: 'mark', x, y, t0: performance.now(), dur: 600, col: '255,215,120' });
        toast(k.name + ' goes to seal the doorway.', '');
        ordersSig = '';
      } else toast("He can't reach the side of that doorway.", 'bad');
      return;
    }
    const g = E.ghostAt(S, x, y);
    if (g && (E.isLit(S, x, y) || nearKnight(g))) {
      E.order(S, k.id, { type: 'faceAt', x, y });
      E.order(S, k.id, { type: 'mark', ghost: g.id });
      fx.push({ type: 'mark', x, y, t0: performance.now(), dur: 500, col: '255,200,120' });
      return;
    }
    if (E.walkable(S, x, y)) {
      if (E.order(S, k.id, { type: 'move', x, y })) {
        fx.push({ type: 'mark', x, y, t0: performance.now(), dur: 600, col: '200,220,255' });
        ordersSig = '';
      } else toast("He can't find a way there.", 'bad');
    }
  }
  const nearKnight = g => E.living(S).some(k => Math.abs(k.x - g.x) + Math.abs(k.y - g.y) <= 1);
  function onKey(e) {
    if (!isOpen() || !S || !running) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const k = selected();
    const dirs = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 };
    if (e.key === ' ') {
      e.preventDefault();
      togglePause();
    } else if (/^[1-5]$/.test(e.key)) {
      const t = S.knights[+e.key - 1];
      if (t) select(t.id, true);
    } else if (e.key in dirs && k) {
      e.preventDefault();
      E.order(S, k.id, { type: 'face', dir: dirs[e.key] });
    } else if ((e.key === 'v' || e.key === 'V') && k && k.role !== 'censer') {
      E.order(S, k.id, { type: 'vigil' });
      ordersSig = '';
    } else if ((e.key === 'h' || e.key === 'H') && k && k.role === 'censer' && k.charges) {
      ui.mode = ui.mode === 'holyfire' ? null : 'holyfire';
      ordersSig = '';
    } else if (e.key === 'Escape') {
      ui.mode = null;
      ordersSig = '';
    }
  }

  // ── Drawing ──
  const TS0 = 32; // px a tile on the cached map
  function hash(x, y) {
    let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // the map, drawn once per mission (a stand-in until the tile sheet, js/placeholders.js cc_tiles)
  function buildMapCanvas() {
    const c = document.createElement('canvas');
    c.width = S.W * TS0;
    c.height = S.H * TS0;
    const g = c.getContext('2d');
    const T = TS0;
    for (let y = 0; y < S.H; y++)
      for (let x = 0; x < S.W; x++) {
        const t = E.tileAt(S, x, y),
          X = x * T,
          Y = y * T,
          r = hash(x, y);
        if (t === '#') {
          g.fillStyle = `rgb(${6 + r * 3},${6 + r * 3},${8 + r * 3})`;
          g.fillRect(X, Y, T, T);
          continue;
        }
        if (t === 'B') {
          // ossuary: bone niches stacked with skulls
          g.fillStyle = '#3d3428';
          g.fillRect(X, Y, T, T);
          for (let i = 0; i < 2; i++)
            for (let j = 0; j < 2; j++) {
              const nx = X + 3 + i * 14,
                ny = Y + 3 + j * 14;
              g.fillStyle = '#1e1912';
              g.fillRect(nx, ny, 12, 11);
              const k = hash(x * 3 + i, y * 5 + j);
              g.fillStyle = k < 0.55 ? '#cdbf9c' : '#a89878';
              if (k < 0.55) {
                g.beginPath();
                g.arc(nx + 6, ny + 5, 4, 0, 7);
                g.fill();
                g.fillStyle = '#1e1912';
                g.fillRect(nx + 3.5, ny + 4, 2, 2);
                g.fillRect(nx + 6.5, ny + 4, 2, 2);
              } else {
                g.fillRect(nx + 1, ny + 7, 10, 2);
                g.fillRect(nx + 2, ny + 4, 8, 2);
              }
            }
          continue;
        }
        // floor flags
        const base = t === 'A' || t === 'X' ? [96, 84, 58] : [74, 70, 78];
        const v = (r - 0.5) * 8;
        g.fillStyle = `rgb(${base[0] + v},${base[1] + v},${base[2] + v})`;
        g.fillRect(X, Y, T, T);
        g.strokeStyle = 'rgba(0,0,0,.35)';
        g.lineWidth = 1;
        g.strokeRect(X + 0.5, Y + 0.5, T - 1, T - 1);
        if (r > 0.82) {
          g.strokeStyle = 'rgba(0,0,0,.4)';
          g.beginPath();
          g.moveTo(X + r * T, Y + 4);
          g.lineTo(X + T * 0.4, Y + T * 0.6);
          g.lineTo(X + T * 0.7, Y + T - 3);
          g.stroke();
        }
        if (t === 'S') {
          // a grave shaft: a dark pit, a lip of broken stone
          g.fillStyle = '#060607';
          g.beginPath();
          g.ellipse(X + T / 2, Y + T / 2, T * 0.4, T * 0.36, 0, 0, 7);
          g.fill();
          g.strokeStyle = '#5a5248';
          g.lineWidth = 2;
          g.stroke();
          g.fillStyle = 'rgba(150,220,190,.12)';
          g.beginPath();
          g.ellipse(X + T / 2, Y + T / 2, T * 0.26, T * 0.2, 0, 0, 7);
          g.fill();
        }
        if (t === 'L') {
          g.strokeStyle = 'rgba(120,160,255,.25)';
          g.lineWidth = 1;
          g.beginPath();
          g.arc(X + T / 2, Y + T / 2, T * 0.3, 0, 7);
          g.stroke();
        }
        if (t === 'O') {
          // an old brazier of the Hierarchy: a stone plinth, an iron bowl of cold ash (drawn lit by drawBraziers)
          g.fillStyle = '#3a3630';
          g.fillRect(X + 3, Y + 3, T - 6, T - 6);
          g.strokeStyle = '#8a7a60';
          g.lineWidth = 2;
          g.strokeRect(X + 3, Y + 3, T - 6, T - 6);
          g.fillStyle = '#1c1a18';
          g.beginPath();
          g.arc(X + T / 2, Y + T / 2, T * 0.3, 0, 7);
          g.fill();
          g.strokeStyle = '#6b5e4e';
          g.stroke();
          g.fillStyle = '#4a4440';
          for (let i = 0; i < 4; i++) {
            const h = hash(x * 7 + i, y * 3);
            g.fillRect(X + T * (0.35 + h * 0.25), Y + T * (0.38 + hash(i, x) * 0.22), 3, 3);
          }
        }
        if (t === 'D' || t === 'C' || t === '=') {
          // a doorway out of the ossuary: iron-bound posts either side of the way through
          const ns = E.walkable(S, x, y - 1) || E.walkable(S, x, y + 1) || E.tileAt(S, x, y - 1) === 'R';
          g.fillStyle = '#2a2420';
          if (ns) {
            g.fillRect(X, Y, 5, T);
            g.fillRect(X + T - 5, Y, 5, T);
          } else {
            g.fillRect(X, Y, T, 5);
            g.fillRect(X, Y + T - 5, T, 5);
          }
          g.fillStyle = '#7a6a50';
          for (let i = 0; i < 3; i++) {
            const o = 5 + i * ((T - 10) / 2);
            if (ns) {
              g.fillRect(X + 1, Y + o - 1, 3, 3);
              g.fillRect(X + T - 4, Y + o - 1, 3, 3);
            } else {
              g.fillRect(X + o - 1, Y + 1, 3, 3);
              g.fillRect(X + o - 1, Y + T - 4, 3, 3);
            }
          }
          if (t === '=') {
            // shut and sealed: oak boards, iron bands, a gold glyph on the wax
            g.fillStyle = '#5a3e26';
            g.fillRect(X + 4, Y + 4, T - 8, T - 8);
            g.strokeStyle = 'rgba(0,0,0,.5)';
            g.lineWidth = 1;
            for (let i = 1; i < 4; i++) {
              g.beginPath();
              if (ns) {
                g.moveTo(X + 4 + (i * (T - 8)) / 4, Y + 4);
                g.lineTo(X + 4 + (i * (T - 8)) / 4, Y + T - 4);
              } else {
                g.moveTo(X + 4, Y + 4 + (i * (T - 8)) / 4);
                g.lineTo(X + T - 4, Y + 4 + (i * (T - 8)) / 4);
              }
              g.stroke();
            }
            g.fillStyle = '#9a1c1c';
            g.beginPath();
            g.arc(X + T / 2, Y + T / 2, T * 0.2, 0, 7);
            g.fill();
            g.fillStyle = '#f0d890';
            g.font = `${T * 0.32}px serif`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText('✸', X + T / 2, Y + T / 2 + 1);
          }
          if (t === 'C') {
            // the roof over it is cracked: dust and a fall of grit, long cracks across the flags
            g.strokeStyle = 'rgba(20,12,6,.85)';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(X + 6, Y + 3);
            g.lineTo(X + T * 0.45, Y + T * 0.4);
            g.lineTo(X + T * 0.35, Y + T * 0.7);
            g.lineTo(X + T * 0.6, Y + T - 3);
            g.moveTo(X + T * 0.45, Y + T * 0.4);
            g.lineTo(X + T - 6, Y + T * 0.3);
            g.stroke();
            g.fillStyle = 'rgba(190,170,140,.7)';
            for (let i = 0; i < 9; i++)
              g.fillRect(X + 6 + hash(x + i, y * 3) * (T - 12), Y + 4 + hash(y + i, x * 7) * (T - 8), 2, 2);
          }
        }
        if (t === 'R') {
          // a roof-fall: broken stone heaped in the doorway
          g.fillStyle = '#16140f';
          g.fillRect(X, Y, T, T);
          for (let i = 0; i < 7; i++) {
            const a = hash(x * 11 + i, y * 5),
              b = hash(y * 13 + i, x);
            g.fillStyle = `rgb(${70 + a * 40},${64 + a * 34},${56 + a * 30})`;
            g.beginPath();
            g.ellipse(X + 5 + a * (T - 10), Y + 5 + b * (T - 10), 4 + b * 5, 3 + a * 4, a * 3, 0, 7);
            g.fill();
          }
        }
        if (t === 'X') {
          g.fillStyle = '#6a5a3a';
          g.fillRect(X + 4, Y + 4, T - 8, T - 8);
          g.fillStyle = '#f0d890';
          g.font = `${T * 0.62}px serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('✸', X + T / 2, Y + T / 2 + 1);
        }
      }
    // wall faces: a rim of light stone where rock meets floor
    for (let y = 0; y < S.H; y++)
      for (let x = 0; x < S.W; x++) {
        if (E.tileAt(S, x, y) !== '#') continue;
        const X = x * T,
          Y = y * T;
        g.fillStyle = 'rgba(170,160,150,.8)';
        if (E.tileAt(S, x, y + 1) !== '#' && y + 1 < S.H) g.fillRect(X, Y + T - 5, T, 5);
        if (E.tileAt(S, x, y - 1) !== '#' && y > 0) g.fillRect(X, Y, T, 2);
        if (E.tileAt(S, x + 1, y) !== '#' && x + 1 < S.W) g.fillRect(X + T - 2, Y, 2, T);
        if (E.tileAt(S, x - 1, y) !== '#' && x > 0) g.fillRect(X, Y, 2, T);
      }
    return c;
  }

  function draw(dt) {
    if (!cx || !cw) return;
    const c = cx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#050507';
    c.fillRect(0, 0, cw, ch);
    if (!S) return;
    if (!mapCv) mapCv = buildMapCanvas();
    // follow the selected knight when zoomed in
    const k = selected();
    if (ui.follow && k) {
      const [kx, ky] = E.posOf(k);
      view.cx += (kx + 0.5 - view.cx) * Math.min(1, dt * 4);
      view.cy += (ky + 0.5 - view.cy) * Math.min(1, dt * 4);
      clampView();
    }
    const ts = tileSize();
    const now = performance.now();
    c.save();
    if (shake > 0) {
      c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake = Math.max(0, shake - dt * 30);
    }
    const [ox, oy] = toScreen(0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(mapCv, ox, oy, S.W * ts, S.H * ts);

    drawAnchor(c, ts, now);
    drawFires(c, ts, now);
    drawDark(c, ts);
    drawBraziers(c, ts, now);
    drawWays(c, ts, now);
    drawCones(c, ts);
    drawColdSpots(c, ts, now);
    drawPaths(c, ts);
    for (const g of S.ghosts) if (E.isLit(S, g.x, g.y) || nearKnight(g)) drawGhost(c, ts, g, now);
    for (const f of S.folk || []) if (f.state !== 'dead' && f.state !== 'lost') drawFolk(c, ts, f, now);
    for (const n of S.knights) if (n.alive && !n.home) drawKnight(c, ts, n, now);
    drawFx(c, ts, now);
    c.restore();
    if (paused) {
      c.fillStyle = 'rgba(40,60,120,.16)';
      c.fillRect(0, 0, cw, ch);
    }
  }

  function drawDark(c, ts) {
    // what no staff lights is dim; the censer's own glow is half-lit
    for (let y = 0; y < S.H; y++)
      for (let x = 0; x < S.W; x++) {
        const l = S.lit ? S.lit[y * S.W + x] : 0;
        if (l === 2) continue;
        // rock is dark already: dimming it too made the corridors hard to tell from it
        if (E.tileAt(S, x, y) === '#') continue;
        const [sx, sy] = toScreen(x, y);
        if (sx > cw || sy > ch || sx + ts < 0 || sy + ts < 0) continue;
        c.fillStyle = l === 1 ? 'rgba(0,0,0,.3)' : 'rgba(0,0,0,.5)';
        c.fillRect(sx - 0.5, sy - 0.5, ts + 1, ts + 1);
      }
  }
  // the Lamplit Way's braziers: a warm glow over the hall each one lights, flames in the bowl, and the
  // kindling knight's progress as a ring round it
  function drawBraziers(c, ts, now) {
    if (!S.braziers || !S.braziers.length) return;
    for (const b of S.braziers) {
      const [sx, sy] = toScreen(b.x + 0.5, b.y + 0.5);
      if (b.lit) {
        c.save();
        c.beginPath();
        for (const i of b.tiles) {
          const [tx, ty] = toScreen(i % S.W, (i / S.W) | 0);
          c.rect(tx - 0.5, ty - 0.5, ts + 1, ts + 1);
        }
        c.clip();
        const R = ts * (E.N.BRAZIER_R + 0.6);
        const fl = 0.9 + 0.1 * Math.sin(now / 110 + b.x);
        const gr = c.createRadialGradient(sx, sy, ts * 0.3, sx, sy, R);
        gr.addColorStop(0, `rgba(255,170,70,${0.5 * fl})`);
        gr.addColorStop(1, 'rgba(255,130,40,0.16)');
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = gr;
        c.fillRect(sx - R, sy - R, R * 2, R * 2);
        c.restore();
        // the flames
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 7; j++) {
          const h = hash(b.x * 13 + j, b.y);
          const q = (now / (420 + h * 300) + h) % 1;
          c.fillStyle = `rgba(255,${150 + 90 * (1 - q)},${60 + 60 * (1 - q)},${0.85 * (1 - q)})`;
          c.beginPath();
          c.arc(
            sx + (h - 0.5) * ts * 0.4 + Math.sin(now / 90 + j) * ts * 0.03,
            sy - q * ts * 0.45,
            ts * (0.16 - 0.1 * q),
            0,
            7
          );
          c.fill();
        }
        c.restore();
      } else {
        // a cold brazier: a faint pulse so you can find the six
        const p = 0.5 + 0.5 * Math.sin(now / 500 + b.x);
        c.strokeStyle = `rgba(255,200,120,${0.25 + 0.2 * p})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(sx, sy, ts * (0.48 + 0.06 * p), 0, 7);
        c.stroke();
      }
    }
    for (const k of E.living(S)) {
      if (!k.kindle) continue;
      const b = k.kindle.b;
      const [sx, sy] = toScreen(b.x + 0.5, b.y + 0.5);
      const f = 1 - k.kindle.left / k.kindle.dur;
      c.strokeStyle = 'rgba(255,210,120,.95)';
      c.lineWidth = Math.max(2, ts * 0.08);
      c.beginPath();
      c.arc(sx, sy, ts * 0.62, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
      c.stroke();
      c.fillStyle = 'rgba(255,180,80,.8)';
      c.beginPath();
      c.arc(sx + (Math.random() - 0.5) * ts * 0.3, sy + (Math.random() - 0.5) * ts * 0.3, 1.5, 0, 7);
      c.fill();
    }
  }
  // the Sealed Ossuary's ways: open ones pulse (gold, the cracked one ember-orange), sealed ones wear a turning
  // gold glyph ring, a sealing knight's progress goes round the doorway, and a way being held fills a bar
  function drawWays(c, ts, now) {
    if (!S.ways || !S.ways.length) return;
    for (const w of S.ways) {
      const [sx, sy] = toScreen(w.x + 0.5, w.y + 0.5);
      if (w.closed === 'sealed') {
        drawGlyphRing(c, sx, sy, ts * 0.62, now, 0.75, 'gold');
        continue;
      }
      if (w.closed) continue;
      const p = 0.5 + 0.5 * Math.sin(now / 380 + w.x);
      c.strokeStyle = w.cracked ? `rgba(255,140,60,${0.35 + 0.3 * p})` : `rgba(240,200,110,${0.3 + 0.3 * p})`;
      c.lineWidth = 2;
      c.setLineDash([5, 4]);
      c.strokeRect(sx - ts * 0.5 + 1, sy - ts * 0.5 + 1, ts - 2, ts - 2);
      c.setLineDash([]);
      if (w.held) {
        const f = Math.min(1, w.held / E.N.HOLD_WAY);
        c.fillStyle = 'rgba(0,0,0,.6)';
        c.fillRect(sx - ts * 0.5, sy - ts * 0.75, ts, ts * 0.14);
        c.fillStyle = 'rgba(240,200,110,.95)';
        c.fillRect(sx - ts * 0.5, sy - ts * 0.75, ts * f, ts * 0.14);
      }
    }
    for (const k of E.living(S)) {
      if (!k.seal) continue;
      const w = k.seal.w;
      const [sx, sy] = toScreen(w.x + 0.5, w.y + 0.5);
      const f = 1 - k.seal.left / k.seal.dur;
      c.strokeStyle = k.seal.paused ? 'rgba(255,140,120,.8)' : 'rgba(255,220,140,.95)';
      c.lineWidth = Math.max(2, ts * 0.08);
      c.beginPath();
      c.arc(sx, sy, ts * 0.62, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
      c.stroke();
      drawGlyphRing(c, sx, sy, ts * 0.45, now * 2, 0.3 + 0.5 * f, 'gold');
    }
  }
  function drawCones(c, ts) {
    for (const k of E.living(S)) {
      if (!k.cone || k.role === 'censer') continue;
      c.save();
      c.beginPath();
      for (const i of k.cone) {
        const [sx, sy] = toScreen(i % S.W, (i / S.W) | 0);
        c.rect(sx - 0.5, sy - 0.5, ts + 1, ts + 1);
      }
      c.clip();
      const [kx, ky] = E.posOf(k);
      const [sx, sy] = toScreen(kx + 0.5, ky + 0.5);
      const gr = c.createRadialGradient(sx, sy, ts * 0.3, sx, sy, ts * E.N.LIGHT);
      gr.addColorStop(0, 'rgba(190,215,255,.30)');
      gr.addColorStop(1, 'rgba(190,215,255,0)');
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = gr;
      c.fillRect(sx - ts * E.N.LIGHT, sy - ts * E.N.LIGHT, ts * E.N.LIGHT * 2, ts * E.N.LIGHT * 2);
      c.restore();
    }
  }
  function drawAnchor(c, ts, now) {
    if (S.translateAt == null) return;
    const pulse = 0.5 + 0.5 * Math.sin(now / 150);
    for (const [x, y] of S.anchor) {
      const [sx, sy] = toScreen(x, y);
      c.fillStyle = `rgba(110,150,255,${0.12 + 0.12 * pulse})`;
      c.fillRect(sx, sy, ts, ts);
    }
    const ax = S.anchor.reduce((s, p) => s + p[0], 0) / S.anchor.length + 0.5;
    const ay = S.anchor.reduce((s, p) => s + p[1], 0) / S.anchor.length + 0.5;
    const r = Math.sqrt(S.anchor.length) * 0.6 * ts;
    drawGlyphRing(c, ...toScreen(ax, ay), r, now, 0.6 + 0.3 * pulse);
  }
  const GLYPHS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];
  function drawGlyphRing(c, x, y, r, now, a, col) {
    const [lc, fc] = col === 'gold' ? ['240,200,110', '255,230,160'] : ['150,185,255', '200,220,255'];
    c.save();
    c.translate(x, y);
    c.rotate(((now % 12000) / 12000) * Math.PI * 2);
    c.strokeStyle = `rgba(${lc},${a})`;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.stroke();
    c.fillStyle = `rgba(${fc},${a})`;
    c.font = `${Math.max(9, r * 0.28)}px serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    GLYPHS.forEach((gl, i) => {
      const t = (i / GLYPHS.length) * Math.PI * 2;
      c.fillText(gl, Math.cos(t) * r * 0.82, Math.sin(t) * r * 0.82);
    });
    c.restore();
  }
  function drawFires(c, ts, now) {
    for (const f of S.fires)
      for (const i of f.tiles) {
        const x = i % S.W,
          y = (i / S.W) | 0;
        const [sx, sy] = toScreen(x, y);
        const fl = 0.55 + 0.25 * Math.sin(now / 70 + i);
        c.fillStyle = `rgba(255,${120 + 40 * Math.sin(now / 90 + i * 3)},40,${fl * 0.55})`;
        c.fillRect(sx, sy, ts, ts);
        for (let j = 0; j < 3; j++) {
          const h = hash(i, j + Math.floor(now / 120));
          c.fillStyle = `rgba(255,${200 + h * 55},120,.7)`;
          c.beginPath();
          c.arc(sx + ts * (0.2 + 0.6 * h), sy + ts * (0.8 - ((now / 600 + h) % 1) * 0.7), ts * 0.06, 0, 7);
          c.fill();
        }
      }
  }
  function drawColdSpots(c, ts, now) {
    const spots = E.coldSpots(S);
    const m = S.knights.find(k => k.role === 'preceptor' && k.alive && !k.home);
    if (m && ui.sel === m.id && E.N.RELIQUARY < 40) {
      // the Reliquary's reach (only drawn when it doesn't cover the whole map)
      const [mx, my] = E.posOf(m);
      const [sx, sy] = toScreen(mx + 0.5, my + 0.5);
      c.strokeStyle = 'rgba(220,230,255,.15)';
      c.setLineDash([4, 6]);
      c.beginPath();
      c.arc(sx, sy, E.N.RELIQUARY * ts, 0, 7);
      c.stroke();
      c.setLineDash([]);
    }
    for (const s of spots) {
      const [x, y] = E.posOf(s);
      const [sx, sy] = toScreen(x + 0.5, y + 0.5);
      const p = 0.5 + 0.5 * Math.sin(now / 260 + s.id);
      const gr = c.createRadialGradient(sx, sy, 0, sx, sy, ts * (0.45 + 0.15 * p));
      gr.addColorStop(0, `rgba(225,240,255,${0.55 + 0.3 * p})`);
      gr.addColorStop(1, 'rgba(225,240,255,0)');
      c.fillStyle = gr;
      c.beginPath();
      c.arc(sx, sy, ts * (0.45 + 0.15 * p), 0, 7);
      c.fill();
    }
  }
  function drawPaths(c, ts) {
    const k = selected();
    if (!k || !k.path.length) return;
    c.strokeStyle = 'rgba(200,220,255,.55)';
    c.lineWidth = 2;
    c.setLineDash([4, 5]);
    c.beginPath();
    const [kx, ky] = E.posOf(k);
    c.moveTo(...toScreen(kx + 0.5, ky + 0.5));
    for (const i of k.path) c.lineTo(...toScreen((i % S.W) + 0.5, ((i / S.W) | 0) + 0.5));
    c.stroke();
    c.setLineDash([]);
    if (k.want != null) {
      const i = k.path[k.path.length - 1];
      const [ex, ey] = toScreen((i % S.W) + 0.5, ((i / S.W) | 0) + 0.5);
      const [dx, dy] = E.DIRS[k.want];
      c.strokeStyle = 'rgba(255,240,180,.8)';
      c.beginPath();
      c.moveTo(ex, ey);
      c.lineTo(ex + dx * ts * 0.5, ey + dy * ts * 0.5);
      c.stroke();
    }
  }

  // a villager from above: a hooded figure in brown homespun (a stand-in until cc_villager_top). Hiding ones are
  // dim in the dark; a panicking one shows a red !; one safe on the landing kneels in a ring of blue light
  function drawFolk(c, ts, f, now) {
    const [x, y] = E.posOf(f);
    const [sx, sy] = toScreen(x + 0.5, y + 0.5);
    const lit = E.isLit(S, f.x, f.y);
    const a = f.state === 'hiding' && !lit ? 0.45 : 1;
    const shake = f.state === 'panic' ? Math.sin(now / 40) * ts * 0.04 : 0;
    c.save();
    c.globalAlpha = a;
    if (f.state === 'safe') {
      c.strokeStyle = `rgba(140,180,255,${0.4 + 0.2 * Math.sin(now / 300 + x)})`;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(sx, sy, ts * 0.42, 0, 7);
      c.stroke();
    }
    const img = art(ART.villager);
    if (img) c.drawImage(img, sx - ts * 0.4 + shake, sy - ts * 0.4, ts * 0.8, ts * 0.8);
    else {
      const r = ts * (f.state === 'safe' ? 0.26 : 0.3);
      c.fillStyle = '#6b4f33';
      c.beginPath();
      c.ellipse(sx + shake, sy + ts * 0.04, r * 1.1, r * 0.9, 0, 0, 7);
      c.fill();
      c.strokeStyle = '#2a1d12';
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = '#8a6a48';
      c.beginPath();
      c.arc(sx + shake, sy - ts * 0.05, r * 0.55, 0, 7);
      c.fill();
      c.fillStyle = '#e0b890';
      c.beginPath();
      c.arc(sx + shake, sy - ts * 0.1, r * 0.28, 0, 7);
      c.fill();
    }
    if (f.state === 'panic') {
      c.fillStyle = '#ff8070';
      c.font = `bold ${Math.max(10, ts * 0.45)}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('!', sx, sy - ts * 0.55);
    } else if (f.state === 'wait') {
      c.fillStyle = '#ffe0a0';
      c.font = `${Math.max(10, ts * 0.4)}px serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('?', sx, sy - ts * 0.55);
    } else if (f.state === 'follow' && f.lead) {
      // a small dot in the colour of the knight he's following
      const k = S.knights.find(k => k.id === f.lead);
      c.fillStyle = k ? TRIM[k.role] || '#cfd8ff' : '#cfd8ff';
      c.beginPath();
      c.arc(sx + ts * 0.26, sy - ts * 0.26, Math.max(2, ts * 0.07), 0, 7);
      c.fill();
    }
    c.restore();
  }
  function drawGhost(c, ts, g, now) {
    const [x, y] = E.posOf(g);
    const [sx, sy] = toScreen(x + 0.5, y + 0.5);
    const wailer = g.kind === 'wailer';
    const img = art(wailer ? ART.wailer : ART.shade);
    const fl = 0.75 + 0.25 * Math.sin(now / 90 + g.id);
    // the selected knight's mark: a gold reticle on the ghost he'll shoot first
    const sk = selected();
    if (sk && sk.mark === g.id) {
      c.save();
      c.translate(sx, sy);
      c.rotate(((now % 4000) / 4000) * Math.PI * 2);
      c.strokeStyle = 'rgba(255,220,120,.95)';
      c.lineWidth = 2;
      for (let q = 0; q < 4; q++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.arc(0, 0, ts * 0.62, -0.45, 0.45);
        c.stroke();
      }
      c.restore();
    }
    if (img) {
      c.save();
      c.globalAlpha = 0.85 * fl;
      c.translate(sx, sy);
      if (g.mv) c.rotate(Math.atan2(g.y - g.mv.fy, g.x - g.mv.fx) + Math.PI / 2);
      c.drawImage(img, -ts * 0.55, -ts * 0.55, ts * 1.1, ts * 1.1);
      c.restore();
      return;
    }
    // stand-in: a pale wisp with a trailing tail and two dark eyes
    let tx = 0,
      ty = 0;
    if (g.mv) {
      tx = g.mv.fx - g.x;
      ty = g.mv.fy - g.y;
    }
    c.save();
    c.globalCompositeOperation = 'lighter';
    // a Wailer is violet, taller in the glow, and its mouth hangs open
    const col = wailer
      ? ['235,215,255', '200,160,255', '160,120,240']
      : ['235,255,245', '160,240,205', '120,220,190'];
    const tail = c.createLinearGradient(sx, sy, sx + tx * ts * 1.2, sy + ty * ts * 1.2);
    tail.addColorStop(0, wailer ? 'rgba(200,160,255,.35)' : 'rgba(170,255,215,.35)');
    tail.addColorStop(1, wailer ? 'rgba(200,160,255,0)' : 'rgba(170,255,215,0)');
    c.strokeStyle = tail;
    c.lineWidth = ts * 0.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(sx, sy);
    c.lineTo(sx + tx * ts * 1.2, sy + ty * ts * 1.2);
    c.stroke();
    const gR = ts * (wailer ? 0.56 : 0.48);
    const gr = c.createRadialGradient(sx, sy, 0, sx, sy, gR);
    gr.addColorStop(0, `rgba(${col[0]},${0.9 * fl})`);
    gr.addColorStop(0.5, `rgba(${col[1]},${0.55 * fl})`);
    gr.addColorStop(1, `rgba(${col[2]},0)`);
    c.fillStyle = gr;
    c.beginPath();
    c.arc(sx, sy, gR, 0, 7);
    c.fill();
    c.restore();
    // eyes toward the nearest knight
    let best = null,
      bd = 1e9;
    for (const k of E.living(S)) {
      const d = Math.hypot(k.x - g.x, k.y - g.y);
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    const a = best ? Math.atan2(best.y - g.y, best.x - g.x) : 0;
    c.fillStyle = 'rgba(20,30,40,.85)';
    for (const s of [-1, 1]) {
      const ex = sx + Math.cos(a) * ts * 0.12 + Math.cos(a + Math.PI / 2) * s * ts * 0.1;
      const ey = sy + Math.sin(a) * ts * 0.12 + Math.sin(a + Math.PI / 2) * s * ts * 0.1;
      c.beginPath();
      c.ellipse(ex, ey, ts * 0.05, ts * 0.075, a, 0, 7);
      c.fill();
    }
    if (wailer) {
      // the open mouth, below the eyes
      const mx = sx + Math.cos(a) * ts * 0.25,
        my = sy + Math.sin(a) * ts * 0.25;
      c.beginPath();
      c.ellipse(mx, my, ts * 0.07, ts * (0.09 + 0.03 * Math.sin(now / 120)), a, 0, 7);
      c.fill();
    }
  }

  function trimOf(k) {
    if (k.id === 'you') return (chars && chars[prefs.key] && chars[prefs.key].col) || '#9ad0ff';
    return TRIM[k.role] || '#6f8ff0';
  }
  function drawKnight(c, ts, k, now) {
    const [x, y] = E.posOf(k);
    let [sx, sy] = toScreen(x + 0.5, y + 0.5);
    const shaken = k.shaken > S.t;
    if (shaken) {
      // a Wailer's cry has him trembling
      sx += Math.sin(now / 23) * ts * 0.04;
      sy += Math.cos(now / 31) * ts * 0.03;
    }
    const a = E.angleOf(k);
    const r = ts * 0.44;
    const sel = ui.sel === k.id;
    // shadow and the selection ring
    c.fillStyle = 'rgba(0,0,0,.45)';
    c.beginPath();
    c.ellipse(sx + r * 0.1, sy + r * 0.15, r * 0.95, r * 0.95, 0, 0, 7);
    c.fill();
    if (sel) {
      c.strokeStyle = '#fff3b0';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(sx, sy, r * 1.15, 0, 7);
      c.stroke();
    }
    const img = art(k.id === 'you' ? ART.confessor : ART[k.role]);
    c.save();
    c.translate(sx, sy);
    if (img) {
      // the real top-down art is drawn facing up
      c.rotate(a + Math.PI / 2);
      c.drawImage(img, -ts * 0.6, -ts * 0.6, ts * 1.2, ts * 1.2);
      c.restore();
    } else {
      c.rotate(a);
      const trim = trimOf(k);
      // the staff (or the censer on its chain), held out ahead on the right
      if (k.role === 'censer') {
        const sw = Math.sin(now / 260) * 0.35;
        c.strokeStyle = '#8a7a6a';
        c.lineWidth = Math.max(1, ts * 0.03);
        c.beginPath();
        c.moveTo(r * 0.35, r * 0.5);
        const ex = r * 1.05,
          ey = r * 0.5 + sw * r;
        c.lineTo(ex, ey);
        c.stroke();
        const g = c.createRadialGradient(ex, ey, 0, ex, ey, r * 0.4);
        g.addColorStop(0, 'rgba(255,220,140,.95)');
        g.addColorStop(1, 'rgba(255,120,40,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(ex, ey, r * 0.4, 0, 7);
        c.fill();
        c.fillStyle = '#c08a3a';
        c.beginPath();
        c.arc(ex, ey, r * 0.13, 0, 7);
        c.fill();
      } else {
        c.strokeStyle = '#6b4a2a';
        c.lineWidth = Math.max(2, ts * 0.07);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-r * 0.2, r * 0.55);
        c.lineTo(r * 1.2, r * 0.55);
        c.stroke();
        const g = c.createRadialGradient(r * 1.22, r * 0.55, 0, r * 1.22, r * 0.55, r * 0.35);
        g.addColorStop(0, 'rgba(230,240,255,1)');
        g.addColorStop(0.4, 'rgba(120,160,255,.8)');
        g.addColorStop(1, 'rgba(80,120,255,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(r * 1.22, r * 0.55, r * 0.35, 0, 7);
        c.fill();
      }
      // Mary's Reliquary on her back
      if (k.role === 'preceptor') {
        c.fillStyle = '#c9a050';
        c.fillRect(-r * 0.95, -r * 0.35, r * 0.4, r * 0.7);
        c.fillStyle = '#fff0b0';
        c.fillRect(-r * 0.85, -r * 0.08, r * 0.2, r * 0.16);
      }
      // the plate: huge pauldrons, a broad back
      const pg = c.createLinearGradient(-r, -r, r, r);
      pg.addColorStop(0, '#f2f5ff');
      pg.addColorStop(0.55, '#a9b4d2');
      pg.addColorStop(1, '#6a7392');
      c.fillStyle = pg;
      c.strokeStyle = trim;
      c.lineWidth = Math.max(1.5, ts * 0.045);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(-r * 0.05, s * r * 0.55, r * 0.42, r * 0.36, 0, 0, 7);
        c.fill();
        c.stroke();
      }
      c.beginPath();
      c.ellipse(-r * 0.15, 0, r * 0.5, r * 0.62, 0, 0, 7);
      c.fill();
      c.stroke();
      // the helm: a great crest along the facing, a visor slit forward
      c.fillStyle = '#dfe6f6';
      c.beginPath();
      c.arc(r * 0.12, 0, r * 0.34, 0, 7);
      c.fill();
      c.strokeStyle = '#3a4058';
      c.lineWidth = Math.max(1, ts * 0.03);
      c.stroke();
      c.strokeStyle = trim;
      c.lineWidth = Math.max(1.5, ts * 0.05);
      c.beginPath();
      c.moveTo(-r * 0.18, 0);
      c.lineTo(r * 0.42, 0);
      c.stroke();
      c.fillStyle = '#1a1d2a';
      c.fillRect(r * 0.32, -r * 0.16, r * 0.08, r * 0.32);
      // the Order's star on each pauldron
      if (ts > 18) {
        c.fillStyle = '#fff0b0';
        c.font = `${r * 0.38}px serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('✸', -r * 0.05, -r * 0.55);
        c.fillText('✸', -r * 0.05, r * 0.55);
      }
      c.restore();
    }
    // hurt flash
    if (S.t - k.touched < 0.4 && k.touched) {
      c.fillStyle = 'rgba(255,40,60,.4)';
      c.beginPath();
      c.arc(sx, sy, r * 1.1, 0, 7);
      c.fill();
    }
    // HP pips and state marks
    if (ts > 14) {
      const pw = ts * 0.16;
      for (let i = 0; i < k.max; i++) {
        c.fillStyle = i < k.hp ? '#6fd08a' : '#3a2a30';
        c.fillRect(sx - (k.max * pw) / 2 + i * pw + 1, sy - r * 1.35, pw - 2, Math.max(2, ts * 0.06));
      }
      if (shaken) {
        c.fillStyle = 'rgba(210,170,255,.95)';
        c.font = `bold ${ts * 0.32}px serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('≈', sx - r * 0.95, sy - r * 0.95);
      }
      if (k.vigil) {
        c.font = `${ts * 0.3}px serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('👁', sx + r * 0.95, sy - r * 0.95);
      }
      if (k.id === 'you') {
        c.fillStyle = '#fff3b0';
        c.font = `bold ${Math.max(9, ts * 0.26)}px Georgia`;
        c.textAlign = 'center';
        c.fillText('YOU', sx, sy + r * 1.5);
      }
    }
  }

  function drawFx(c, ts, now) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      const p = (now - f.t0) / f.dur;
      if (p >= 1) {
        fx.splice(i, 1);
        continue;
      }
      if (f.type === 'shot') {
        // the bolt streaks like a falling star; a miss flies past and sparks off the stone
        const [x0, y0] = toScreen(f.x0 + 0.5, f.y0 + 0.5);
        let [x1, y1] = toScreen(f.x1 + 0.5, f.y1 + 0.5);
        if (!f.hit) {
          x1 += f.jit * ts * 0.8;
          y1 -= f.jit * ts * 0.8;
        }
        const q = Math.min(1, p * 2.2);
        const hx = x0 + (x1 - x0) * q,
          hy = y0 + (y1 - y0) * q;
        const tq = Math.max(0, q - 0.35);
        const tx = x0 + (x1 - x0) * tq,
          ty = y0 + (y1 - y0) * tq;
        c.save();
        c.globalCompositeOperation = 'lighter';
        const g = c.createLinearGradient(tx, ty, hx, hy);
        g.addColorStop(0, 'rgba(120,160,255,0)');
        g.addColorStop(1, 'rgba(210,230,255,.95)');
        c.strokeStyle = g;
        c.lineWidth = Math.max(2, ts * 0.12);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(tx, ty);
        c.lineTo(hx, hy);
        c.stroke();
        c.fillStyle = 'rgba(235,245,255,.95)';
        c.beginPath();
        c.arc(hx, hy, Math.max(2, ts * 0.09), 0, 7);
        c.fill();
        if (q >= 1) {
          const b = (p - 1 / 2.2) / (1 - 1 / 2.2);
          c.fillStyle = f.hit ? `rgba(160,190,255,${1 - b})` : `rgba(200,200,180,${0.7 * (1 - b)})`;
          c.beginPath();
          c.arc(x1, y1, ts * (0.15 + 0.35 * b), 0, 7);
          c.fill();
        }
        c.restore();
      } else if (f.type === 'laid') {
        // the Dark rite's embers: a violet ring that burns out
        const [x, y] = toScreen(f.x + 0.5, f.y + 0.5);
        c.save();
        c.globalCompositeOperation = 'lighter';
        const n = 10;
        for (let j = 0; j < n; j++) {
          const t = (j / n) * Math.PI * 2 + p * 3;
          const rr = ts * (0.2 + 0.5 * p);
          c.fillStyle = f.how === 'fire' ? `rgba(255,170,80,${1 - p})` : `rgba(190,120,255,${1 - p})`;
          c.beginPath();
          c.arc(x + Math.cos(t) * rr, y + Math.sin(t) * rr - p * ts * 0.3, ts * 0.06 * (1 - p) + 1, 0, 7);
          c.fill();
        }
        c.restore();
      } else if (f.type === 'touch' || f.type === 'parry') {
        const [x, y] = toScreen(f.x + 0.5, f.y + 0.5);
        c.strokeStyle = f.type === 'touch' ? `rgba(255,70,90,${1 - p})` : `rgba(255,255,255,${1 - p})`;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, y, ts * (0.4 + 0.5 * p), 0, 7);
        c.stroke();
      } else if (f.type === 'ring') {
        const [x, y] = toScreen(f.x + 0.5, f.y + 0.5);
        c.strokeStyle = `rgba(${f.col},${1 - p})`;
        c.lineWidth = 3;
        c.beginPath();
        c.arc(x, y, ts * f.r * p, 0, 7);
        c.stroke();
      } else if (f.type === 'mist') {
        const [x, y] = toScreen(f.x + 0.5, f.y + 0.5);
        const g = c.createRadialGradient(x, y, 0, x, y, ts * (0.4 + p));
        g.addColorStop(0, `rgba(200,210,220,${0.4 * (1 - p)})`);
        g.addColorStop(1, 'rgba(200,210,220,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, ts * (0.4 + p), 0, 7);
        c.fill();
      } else if (f.type === 'motes') {
        const [x, y] = toScreen(f.x + 0.5, f.y + 0.5);
        for (let j = 0; j < 12; j++) {
          const h = hash(j, 7);
          c.fillStyle = `rgba(255,235,160,${1 - p})`;
          c.beginPath();
          c.arc(x + (h - 0.5) * ts * 1.2, y - p * ts * (0.8 + h), 2, 0, 7);
          c.fill();
        }
      } else if (f.type === 'arc') {
        const [x0, y0] = toScreen(f.x0 + 0.5, f.y0 + 0.5);
        const [x1, y1] = toScreen(f.x1 + 0.5, f.y1 + 0.5);
        const q = Math.min(1, p * 1.5);
        c.fillStyle = 'rgba(255,190,90,.9)';
        for (let j = 0; j < 6; j++) {
          const t = Math.max(0, q - j * 0.05);
          const ax = x0 + (x1 - x0) * t,
            ay = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * ts * 1.2;
          c.beginPath();
          c.arc(ax, ay, Math.max(1.5, ts * 0.07), 0, 7);
          c.fill();
        }
      } else if (f.type === 'mark') {
        const [x, y] = toScreen(f.x + 0.5, f.y + 0.5);
        c.strokeStyle = `rgba(${f.col},${1 - p})`;
        c.lineWidth = 2;
        c.strokeRect(x - ts * 0.4, y - ts * 0.4, ts * 0.8, ts * 0.8);
      } else if (f.type === 'glyphs') {
        const tiles = f.where === 'landing' ? landingTiles() : S.anchor;
        if (!tiles.length) continue;
        const ax = tiles.reduce((s, q) => s + q[0], 0) / tiles.length + 0.5;
        const ay = tiles.reduce((s, q) => s + q[1], 0) / tiles.length + 0.5;
        const [x, y] = toScreen(ax, ay);
        c.fillStyle = `rgba(140,180,255,${0.35 * (1 - p)})`;
        c.beginPath();
        c.arc(x, y, ts * 2.5 * (0.5 + p), 0, 7);
        c.fill();
        drawGlyphRing(c, x, y, ts * 2 * (0.6 + 0.6 * p), now, 1 - p);
      }
    }
  }
  function landingTiles() {
    const out = [];
    for (let y = 0; y < S.H; y++) for (let x = 0; x < S.W; x++) if (S.map[y][x] === 'L') out.push([x, y]);
    return out;
  }

  window.addEventListener('DOMContentLoaded', () => {
    const b = $('btn-catacomb');
    if (b) b.addEventListener('click', open);
  });
  window.Catacomb = {
    open,
    close,
    _state: () => S,
    _start: mi => start(mi),
    _begin: () => {
      const b = $('cc-begin');
      if (b) b.click();
    }
  };
})();
