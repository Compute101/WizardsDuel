// ═══════════════════════════════════════════════════════════════════════
// THE ARENA (step 1: the test builder). The Xangar fighting pit in the Mire (docs/arena-design.md).
// Build two sides from any roster wizard and any fighter (at a SURVIVAL_LEVELS level), then fight it
// yourself, watch the AI play it out on the battle screen, or simulate it silently N times (simMatchN).
// Every result goes into a ledger (localStorage wd-arena-ledger) per matchup.
// The battle screen holds four seats, so a fight has at most four, side B at most three; to fight or watch,
// side A's first seat must be a wizard (it's your seat). Simulations take any four.
// Uses js/game.js: startExploreBattle (its onEnd brings you back here), exploreSeats, exploreFighterCfg,
// simMatchN, CHAR_DEFS, FIGHTER_DEFS, SURVIVAL_LEVELS. Styles: #arena-overlay in css/style.css.
// ═══════════════════════════════════════════════════════════════════════
const Arena = (() => {
  'use strict';
  const LEDGER_KEY = 'wd-arena-ledger',
    SETUP_KEY = 'wd-arena-setup',
    MAX_SEATS = 4,
    MAX_B = 3;
  const PRESETS = [
    { name: 'Duel', A: [['eldrin']], B: [['mal']] },
    { name: 'Wizard v Xangar trio', A: [['durin']], B: [['xg_brawler'], ['xg_berserker'], ['xg_gladiator']] },
    { name: 'Two wizards v the Red Tusk', A: [['sylvara'], ['durin']], B: [['xg_champion', 1]] },
    { name: 'Wizards 2 v 2', A: [['frederick'], ['aurelia']], B: [['mordant'], ['skadi']] },
    {
      name: 'Wizard v Echo band',
      A: [['cinder']],
      B: [['echo_fire_strong'], ['echo_water_weak'], ['echo_earth_weak']]
    },
    {
      name: 'Stillmark v Tuskholds',
      A: [['hm_captain'], ['hm_warden']],
      B: [['tusk_warrior'], ['tusk_spear']]
    }
  ];
  let A = [],
    B = [],
    ai = 'normal',
    simN = 50,
    root = null,
    busy = false,
    watchTimer = null;

  const isWiz = k => typeof CHAR_DEFS !== 'undefined' && !!CHAR_DEFS[k] && !(FIGHTER_DEFS || {})[k];
  const defName = k => {
    const d = isWiz(k) ? CHAR_DEFS[k] : FIGHTER_DEFS[k];
    return d ? d.name : k;
  };
  const lvName = l => (l ? SURVIVAL_LEVELS[l].name + ' ' : '');
  const label = e => lvName(e.level) + defName(e.key);
  const sideLabel = S => S.map(label).join(' + ');
  const matchKey = () => sideLabel(A) + '  v  ' + sideLabel(B) + '  [' + ai + ']';
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function loadSetup() {
    try {
      const s = JSON.parse(localStorage.getItem(SETUP_KEY) || 'null');
      if (s && s.A && s.B) ({ A, B, ai = 'normal', simN = 50 } = s);
    } catch (e) {}
    if (!A.length) usePreset(0);
  }
  const saveSetup = () => localStorage.setItem(SETUP_KEY, JSON.stringify({ A, B, ai, simN }));
  function ledger() {
    try {
      return JSON.parse(localStorage.getItem(LEDGER_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }
  function note(kind, winner, rounds) {
    const L = ledger(),
      k = matchKey(),
      r = (L[k] = L[k] || { A: 0, B: 0, draw: 0, n: 0, rounds: 0, live: 0 });
    r[winner === 'A' || winner === 'B' ? winner : 'draw']++;
    r.n++;
    r.rounds += rounds || 0;
    if (kind === 'live') r.live++;
    r.t = Date.now();
    localStorage.setItem(LEDGER_KEY, JSON.stringify(L));
  }
  function usePreset(i) {
    const p = PRESETS[i];
    A = p.A.map(([key, level]) => ({ key, level: level || 0 }));
    B = p.B.map(([key, level]) => ({ key, level: level || 0 }));
  }

  // the seats for the engine: side A first (A[0] is "you"), then B, as exploreSeats lays them out
  function seats(human) {
    const toFoe = e => (isWiz(e.key) ? { key: e.key, wizard: true } : { key: e.key, level: e.level });
    const list = exploreSeats({
      wizKey: A[0].key,
      foes: B.map(toFoe),
      allies: A.slice(1).map(toFoe),
      human,
      carry: false
    });
    if (!isWiz(A[0].key)) list[0].cfg = exploreFighterCfg({ key: A[0].key, level: A[0].level });
    return list;
  }
  function problem(live) {
    if (!A.length || !B.length) return 'Each side needs someone.';
    if (A.length + B.length > MAX_SEATS) return 'Four fighters at most (the battle screen has four seats).';
    if (B.length > MAX_B) return 'Side B can have three at most.';
    if (live && !isWiz(A[0].key))
      return "Side A's first seat must be a wizard to fight or watch (it's your seat).";
    return null;
  }

  // ── fight it yourself, or watch the AI play your seat ──
  function fight(watch) {
    const why = problem(true);
    if (why) return flash(why);
    saveSetup();
    close();
    const toFoe = e => (isWiz(e.key) ? { key: e.key, wizard: true } : { key: e.key, level: e.level });
    const aiWas = aiDifficulty;
    aiDifficulty = ai;
    startExploreBattle({
      wizKey: A[0].key,
      foes: B.map(toFoe),
      allies: A.slice(1).map(toFoe),
      spar: true,
      text: {
        winTitle: 'Side A wins',
        loseTitle: 'Side B wins',
        win: 'The pit roars. ' + sideLabel(A) + ' stand victorious.',
        lose: 'The pit roars. ' + sideLabel(B) + ' stand victorious.'
      },
      onEnd: won => {
        stopWatch();
        aiDifficulty = aiWas;
        note('live', won ? 'A' : 'B', (gs && gs.round) || 0);
        open();
      }
    });
    if (watch) {
      const me = seatSetup && seatSetup.find(s => s.who === 'p1');
      if (me) me.human = false;
      // answer any pick still waiting on the (now AI) seat, as tools/qa/battle.js does
      watchTimer = setInterval(() => {
        if (typeof gs === 'undefined' || !gs || gameEnded) return;
        if (gs.myTurn && gs.turnPlayer && !seatSetup.find(s => s.who === gs.turnPlayer).human) {
          const w = gs.turnPlayer;
          gs.myTurn = false;
          gs.pending[w] = aiChooseSync(w);
          promptNextPicker();
        }
      }, 400);
    }
  }
  function stopWatch() {
    if (watchTimer) clearInterval(watchTimer);
    watchTimer = null;
  }

  // ── simulate silently, in chunks so the page stays alive ──
  function simulate() {
    const why = problem(false);
    if (why || busy) return why && flash(why);
    saveSetup();
    busy = true;
    const aiWas = aiDifficulty,
      tally = { A: 0, B: 0, draw: 0, rounds: 0 };
    let done = 0;
    const step = () => {
      try {
        for (let i = 0; i < 5 && done < simN; i++, done++) {
          const list = seats(false),
            r = simMatchN(list, ai);
          // a two-seat bout reports the winning seat (p1 / p2), a team bout the side
          const seat = /^p\d+$/.test(r.winner) ? list[+r.winner.slice(1) - 1] : null,
            win = seat ? seat.team : r.winner,
            w = win === 'A' || win === 'B' ? win : 'draw';
          tally[w]++;
          tally.rounds += r.rounds;
          note('sim', w, r.rounds);
        }
      } catch (e) {
        busy = false;
        aiDifficulty = aiWas;
        return flash('Simulation failed: ' + e.message);
      }
      flash('Simulating… ' + done + ' / ' + simN, true);
      if (done < simN) return setTimeout(step, 0);
      busy = false;
      aiDifficulty = aiWas;
      render();
      flash(
        `${simN} bouts: A ${pct(tally.A, simN)}, B ${pct(tally.B, simN)}, drawn ${tally.draw}, ` +
          `${(tally.rounds / simN).toFixed(1)} rounds`,
        true
      );
    };
    setTimeout(step, 0);
  }
  const pct = (x, n) => (n ? Math.round((100 * x) / n) + '%' : '–');

  // ── the screen ──
  function options(sel) {
    const wiz = Object.keys(CHAR_DEFS)
      .filter(isWiz)
      .sort((a, b) => defName(a).localeCompare(defName(b)));
    const fig = Object.keys(FIGHTER_DEFS).sort((a, b) => {
      const pa = FIGHTER_DEFS[a].pit ? 0 : 1,
        pb = FIGHTER_DEFS[b].pit ? 0 : 1;
      return pa - pb || defName(a).localeCompare(defName(b));
    });
    const o = k => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(defName(k))}</option>`;
    return (
      `<option value="">＋ Add…</option><optgroup label="Wizards">${wiz.map(o).join('')}</optgroup>` +
      `<optgroup label="Fighters (Xangar first)">${fig.map(o).join('')}</optgroup>`
    );
  }
  function sideHtml(name, S) {
    const rows = S.map((e, i) => {
      const lv = isWiz(e.key)
        ? '<span class="ar-wiz">wizard</span>'
        : `<select data-lv="${name}:${i}">${SURVIVAL_LEVELS.map(
            (l, j) =>
              `<option value="${j}"${j === e.level ? ' selected' : ''}>${l.name || 'Recruit'}</option>`
          ).join('')}</select>`;
      const face =
        (isWiz(e.key) ? CHAR_DEFS[e.key] : FIGHTER_DEFS[e.key]).face || `portraits/small/${e.key}.jpg`;
      return (
        `<div class="ar-row"><img src="${esc(face)}" alt="" onerror="this.style.visibility='hidden'">` +
        `<span class="ar-nm">${esc(defName(e.key))}</span>${lv}<button data-del="${name}:${i}">✕</button></div>`
      );
    }).join('');
    return (
      `<div class="ar-side"><h3>Side ${name}${name === 'A' ? ' <small>(first seat is you)</small>' : ''}</h3>${rows}` +
      `<select data-add="${name}">${options('')}</select></div>`
    );
  }
  function ledgerHtml() {
    const L = ledger(),
      keys = Object.keys(L).sort((a, b) => (L[b].t || 0) - (L[a].t || 0));
    if (!keys.length) return '<p class="ar-empty">No bouts yet.</p>';
    return (
      '<table><tr><th>Matchup</th><th>Bouts</th><th>A</th><th>B</th><th>Drawn</th><th>Rounds</th></tr>' +
      keys
        .slice(0, 30)
        .map(k => {
          const r = L[k];
          return (
            `<tr${k === matchKey() ? ' class="ar-now"' : ''}><td>${esc(k)}</td><td>${r.n}${r.live ? ' (' + r.live + ' live)' : ''}</td>` +
            `<td>${pct(r.A, r.n)}</td><td>${pct(r.B, r.n)}</td><td>${r.draw}</td><td>${(r.rounds / r.n).toFixed(1)}</td></tr>`
          );
        })
        .join('') +
      '</table>'
    );
  }
  function render() {
    if (!root) return;
    root.innerHTML =
      `<div class="ar-box"><div class="ar-top"><h2>⚔ The Arena <small>the Xangar pit · test bouts</small></h2>` +
      `<button class="ar-x" data-close>✕</button></div>` +
      `<div class="ar-presets">${PRESETS.map((p, i) => `<button data-preset="${i}">${esc(p.name)}</button>`).join('')}</div>` +
      `<div class="ar-sides">${sideHtml('A', A)}<div class="ar-vs">VS</div>${sideHtml('B', B)}</div>` +
      `<div class="ar-ctl"><label>AI <select data-ai><option value="normal"${ai === 'normal' ? ' selected' : ''}>Normal</option>` +
      `<option value="easy"${ai === 'easy' ? ' selected' : ''}>Easy</option></select></label>` +
      `<button class="ar-go" data-fight>⚔ Fight</button><button class="ar-go" data-watch>👁 Watch</button>` +
      `<label>Bouts <input type="number" min="1" max="1000" value="${simN}" data-n></label>` +
      `<button class="ar-go" data-sim>📊 Simulate</button></div>` +
      `<div class="ar-msg" id="ar-msg"></div>` +
      `<div class="ar-ledger"><h3>Ledger <button data-clear>Clear</button></h3>${ledgerHtml()}</div></div>`;
  }
  let clearArmed = false;
  function flash(msg, keep) {
    const m = root && root.querySelector('#ar-msg');
    if (m) {
      m.textContent = msg;
      m.classList.toggle('ok', !!keep);
    }
  }
  function onClick(ev) {
    const b = ev.target.closest('button');
    if (!b || busy) return;
    const d = b.dataset;
    if ('close' in d) return close();
    if (d.preset != null) usePreset(+d.preset);
    else if (d.del) {
      const [s, i] = d.del.split(':');
      (s === 'A' ? A : B).splice(+i, 1);
    } else if ('fight' in d) return fight(false);
    else if ('watch' in d) return fight(true);
    else if ('sim' in d) return simulate();
    else if ('clear' in d) {
      if (!clearArmed) {
        clearArmed = true;
        b.textContent = 'Tap again to clear';
        return;
      }
      localStorage.removeItem(LEDGER_KEY);
    }
    clearArmed = false;
    saveSetup();
    render();
  }
  function onChange(ev) {
    const t = ev.target,
      d = t.dataset;
    if (d.add != null && t.value) {
      const S = d.add === 'A' ? A : B;
      S.push({ key: t.value, level: 0 });
      const why = problem(false);
      if (why) S.pop();
      render();
      if (why) flash(why);
    } else if (d.lv) {
      const [s, i] = d.lv.split(':');
      (s === 'A' ? A : B)[+i].level = +t.value;
      render();
    } else if ('ai' in d) {
      ai = t.value;
      render();
    } else if ('n' in d) simN = Math.max(1, Math.min(1000, Math.round(+t.value) || 50));
    saveSetup();
  }
  function open() {
    if (typeof CHAR_DEFS === 'undefined' || !Object.keys(FIGHTER_DEFS || {}).length)
      return setTimeout(open, 300); // characters and fighters still loading
    if (!root) {
      root = document.createElement('div');
      root.id = 'arena-overlay';
      root.addEventListener('click', onClick);
      root.addEventListener('change', onChange);
      document.body.appendChild(root);
    }
    loadSetup();
    root.classList.add('on');
    render();
  }
  function close() {
    if (root) root.classList.remove('on');
  }
  window.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('btn-arena');
    if (b) b.addEventListener('click', open);
  });
  return { open, close, _seats: seats, _simulate: simulate, _setup: s => (s && ({ A, B } = s), { A, B }) };
})();
if (typeof window !== 'undefined') window.Arena = Arena;
