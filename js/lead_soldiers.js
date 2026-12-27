// ═══════════════════════════════════════════════════════════════════════
// LEAD SOLDIERS: the painted army on Brazz and Duv's table in Anvilmoot (js/anvilmoot_houses.js), a small
// rank-and-file wargame: the Battle of Grimscar Pass, dwarves (you, at the near edge) against the goblin host.
// Take turns: each of your regiments may move and then charge a regiment beside it, or stand and shoot. In a
// fight both sides roll a die a figure (up to FRONT), to hit and then the other's armour. The side that did
// better, counting a charge, ranks and friends beside the foe, wins it, and the loser rolls two dice against
// its nerve or breaks and runs. ROUNDS rounds; whoever has more of their army left wins the day.
//   the rules (LeadSoldiers.create / reach / canHit / act / endTurn / aiStep) are pure and run in Node:
//     node tools/lead_sim.js [games]
//   LeadSoldiers.play({kid, foeName, hint}) → Promise<{won, draw} | null> draws the table over whatever is there.
// ═══════════════════════════════════════════════════════════════════════
(function (root) {
  'use strict';
  const COLS = 6,
    ROWS = 7,
    ROUNDS = 7,
    FRONT = 5; // figures who can fight at once
  // n figures, hit / save: the least roll of a die that hits / is saved, mv squares, nerve (2 dice, or under), shoot range
  const TYPES = {
    shields: {
      name: 'Shieldwall',
      n: 8,
      hit: 4,
      save: 4,
      mv: 1,
      nerve: 9,
      worth: 5,
      img: 'sprites/mine/mine_warrior.png'
    },
    hammers: {
      name: 'Hammerers',
      n: 6,
      hit: 3,
      save: 5,
      mv: 1,
      nerve: 10,
      worth: 6,
      img: 'sprites/frontline/deep_warden.png'
    },
    bolts: {
      name: 'Crossbows',
      n: 6,
      hit: 5,
      save: 5,
      mv: 1,
      nerve: 9,
      shoot: 4,
      aim: 4,
      worth: 5,
      img: 'sprites/frontline/deep_bolter.png'
    },
    badgers: {
      name: 'War Badgers',
      n: 4,
      hit: 3,
      save: 4,
      mv: 3,
      nerve: 8,
      worth: 9,
      img: 'sprites/badgers/soot.png',
      big: 1
    },
    mob: {
      name: 'Goblin Mob',
      n: 12,
      hit: 5,
      save: 6,
      mv: 2,
      nerve: 7,
      worth: 2.5,
      img: 'sprites/forest/goblin.png'
    },
    archers: {
      name: 'Goblin Archers',
      n: 8,
      hit: 6,
      save: 6,
      mv: 2,
      nerve: 5,
      shoot: 4,
      aim: 5,
      worth: 3,
      img: 'sprites/forest/goblin.png'
    },
    varg: {
      name: 'Wild Varg',
      n: 5,
      hit: 4,
      save: 5,
      mv: 3,
      nerve: 6,
      worth: 6,
      img: 'sprites/forest/varg.png'
    },
    orcs: {
      name: 'Orc Brutes',
      n: 8,
      hit: 3,
      save: 5,
      mv: 2,
      nerve: 7,
      worth: 6.5,
      img: 'sprites/forest/orc_bigun.png'
    }
  };
  const FIELD = [
    // [type, side, x, y]: 0 you, 1 the goblins
    ['shields', 0, 1, 5],
    ['hammers', 0, 2, 5],
    ['shields', 0, 3, 5],
    ['bolts', 0, 2, 6],
    ['badgers', 0, 5, 5],
    ['mob', 1, 1, 1],
    ['orcs', 1, 2, 1],
    ['mob', 1, 3, 1],
    ['mob', 1, 4, 1],
    ['archers', 1, 3, 0],
    ['orcs', 1, 2, 0],
    ['varg', 1, 0, 1]
  ];
  // ground nobody can stand on: the pass's two crags (shots go round them)
  const CRAGS = [
    [0, 3],
    [4, 3]
  ];

  function create(o = {}) {
    const S = { round: 1, side: 0, units: [], over: null, r: o.r || Math.random, log: [] };
    FIELD.forEach(([type, side, x, y], id) => {
      const T = TYPES[type],
        n = Math.max(1, T.n - (side && o.kid ? 3 : 0));
      S.units.push({ id, type, side, x, y, n, max: n, moved: false, done: false });
    });
    return S;
  }
  const at = (S, x, y) => S.units.find(u => u.n > 0 && u.x === x && u.y === y) || null;
  const crag = (x, y) => CRAGS.some(c => c[0] === x && c[1] === y);
  const near = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const STEPS = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ];
  // the squares a regiment can get to: [{x, y}]
  function reach(S, u) {
    if (u.moved || u.done) return [];
    const seen = { [u.x + ',' + u.y]: 0 },
      q = [[u.x, u.y]],
      out = [];
    while (q.length) {
      const [x, y] = q.shift(),
        d = seen[x + ',' + y];
      if (d >= TYPES[u.type].mv) continue;
      for (const [a, b] of STEPS) {
        const nx = x + a,
          ny = y + b,
          k = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || k in seen || crag(nx, ny) || at(S, nx, ny))
          continue;
        seen[k] = d + 1;
        q.push([nx, ny]);
        out.push({ x: nx, y: ny });
      }
    }
    return out;
  }
  // how it could strike that foe from where it stands: 'fight', 'shoot' or null
  function canHit(S, u, f) {
    if (u.done || f.side === u.side || f.n <= 0) return null;
    const d = near(u, f);
    if (d === 1) return 'fight';
    return TYPES[u.type].shoot && !u.moved && d <= TYPES[u.type].shoot ? 'shoot' : null;
  }
  const targets = (S, u) => S.units.filter(f => canHit(S, u, f));
  const die = S => 1 + Math.floor(S.r() * 6);
  const rolls = (S, n, need) => {
    let k = 0;
    for (let i = 0; i < n; i++) if (die(S) >= need) k++;
    return k;
  };
  function wounds(S, a, b, need) {
    const hits = rolls(S, Math.min(FRONT, a.n), need);
    return Math.min(b.n, hits - rolls(S, hits, TYPES[b.type].save));
  }
  // the bonuses a side brings to a fight, by name
  function bonus(S, a, b, charging) {
    const out = [];
    if (charging) out.push(['charge', 1]);
    if (a.n > FRONT) out.push(['ranks', 1]);
    const help = S.units.filter(u => u.n > 0 && u.side === a.side && u !== a && near(u, b) === 1).length;
    if (help) out.push(['flanks', Math.min(2, help)]);
    return out;
  }
  const sum = l => l.reduce((n, q) => n + q[1], 0);
  function move(S, u, x, y) {
    u.x = x;
    u.y = y;
    u.moved = true;
  }
  // strike: returns what happened, for the telling
  function act(S, u, f) {
    const how = canHit(S, u, f);
    if (!how) return null;
    u.done = true;
    if (how === 'shoot') {
      const w = wounds(S, u, f, TYPES[u.type].aim);
      f.n -= w;
      const R = { how, a: u, b: f, w, dead: f.n <= 0 };
      if (!R.dead && w >= 3) nerve(S, f, 0, R);
      check(S);
      return R;
    }
    const wa = wounds(S, u, f, TYPES[u.type].hit),
      wb = wounds(S, f, u, TYPES[f.type].hit),
      ba = bonus(S, u, f, u.moved),
      bb = bonus(S, f, u, false);
    f.n -= wa;
    u.n -= wb;
    const R = { how, a: u, b: f, w: wa, back: wb, ba, bb, dead: f.n <= 0, fell: u.n <= 0 };
    const diff = wa + sum(ba) - (wb + sum(bb));
    if (!R.dead && !R.fell && diff) nerve(S, diff > 0 ? f : u, Math.abs(diff), R);
    check(S);
    return R;
  }
  function nerve(S, u, by, R) {
    const roll = die(S) + die(S);
    R.nerve = { u, roll, need: TYPES[u.type].nerve - by };
    if (roll > R.nerve.need) {
      R.broke = u;
      u.fled = true;
      u.n = 0;
    }
  }
  const worthOf = (S, side) =>
    S.units.filter(u => u.side === side).reduce((n, u) => n + u.n * TYPES[u.type].worth, 0);
  const share = (S, side) =>
    worthOf(S, side) /
    S.units.filter(u => u.side === side).reduce((n, u) => n + u.max * TYPES[u.type].worth, 0);
  function check(S) {
    const a = share(S, 0),
      b = share(S, 1);
    if (!a || !b) S.over = a ? 'won' : 'lost';
  }
  function endTurn(S) {
    S.units.forEach(u => (u.moved = u.done = false));
    S.side = 1 - S.side;
    if (S.side === 0 && ++S.round > ROUNDS && !S.over) {
      const d = share(S, 0) - share(S, 1);
      S.over = Math.abs(d) < 0.08 ? 'draw' : d > 0 ? 'won' : 'lost';
    }
  }
  // ── the other player (and the sim's): the likeliest gain, regiment by regiment ──
  function odds(S, u, f, how, charging) {
    const p = (a, b, need) => ((Math.min(FRONT, a.n) * (7 - need)) / 6) * ((TYPES[b.type].save - 1) / 6);
    if (how === 'shoot') return p(u, f, TYPES[u.type].aim) * TYPES[f.type].worth;
    const wa = Math.min(f.n, p(u, f, TYPES[u.type].hit)),
      wb = Math.min(u.n, p(f, u, TYPES[f.type].hit)),
      diff = wa + sum(bonus(S, u, f, charging)) - wb - sum(bonus(S, f, u, false)),
      run = (t, by) => Math.max(0, Math.min(1, (by - TYPES[t.type].nerve + 11) / 12));
    let v = wa * TYPES[f.type].worth - wb * TYPES[u.type].worth;
    if (diff > 0) v += run(f, diff) * f.n * TYPES[f.type].worth;
    if (diff < 0) v -= run(u, -diff) * u.n * TYPES[u.type].worth;
    return v;
  }
  // one regiment's go for the side whose turn it is: {u, from, to, f} (already moved; strike f yourself), or null
  function aiStep(S) {
    const mine = S.units.filter(u => u.side === S.side && u.n > 0 && !u.done && !u.passed),
      foes = S.units.filter(u => u.side !== S.side && u.n > 0);
    if (!mine.length || !foes.length) {
      S.units.forEach(u => (u.passed = false));
      return null;
    }
    let best = null;
    for (const u of mine) {
      const home = { x: u.x, y: u.y };
      for (const p of [home].concat(reach(S, u))) {
        const stay = p === home;
        u.x = p.x;
        u.y = p.y;
        const m0 = u.moved;
        u.moved = m0 || !stay;
        for (const f of targets(S, u)) {
          const v = odds(S, u, f, canHit(S, u, f), !stay);
          if (v > 0.5 && (!best || v > best.v)) best = { v, u, to: p, f, stay };
        }
        u.moved = m0;
      }
      u.x = home.x;
      u.y = home.y;
    }
    if (!best) {
      // nothing worth striking: close up (bows hold their ground once something's in range)
      const u = mine[0],
        d = p => Math.min(...foes.map(f => near(p, f))),
        to = reach(S, u).sort((a, b) => d(a) - d(b))[0];
      u.passed = true;
      const go = to && d(to) < d(u) && !(TYPES[u.type].shoot && d(u) <= 3),
        from = { x: u.x, y: u.y };
      if (go) move(S, u, to.x, to.y);
      return { u, from, to: go ? to : null, f: null };
    }
    const from = { x: best.u.x, y: best.u.y };
    if (!best.stay) move(S, best.u, best.to.x, best.to.y);
    return { u: best.u, from, to: best.stay ? null : best.to, f: best.f };
  }
  const Rules = {
    COLS,
    ROWS,
    ROUNDS,
    TYPES,
    CRAGS,
    create,
    at,
    crag,
    reach,
    canHit,
    targets,
    move,
    act,
    endTurn,
    aiStep,
    share,
    odds
  };

  // ═══ the table ═══
  let open = null;
  function play(o = {}) {
    const dlg = Dialogue.book('anvilmoot-houses');
    if (open) return Promise.resolve(null);
    return new Promise(done => {
      let S = create(o),
        sel = null,
        busy = false,
        gone = false;
      const el = document.createElement('div');
      el.id = 'ls-screen';
      el.innerHTML = `<div class="ls-top"><b>The Battle of Grimscar Pass</b><span id="ls-turn"></span>
        <button type="button" id="ls-help" title="How to play">ⓘ</button><button type="button" id="ls-x" title="Leave the table">✕</button></div>
        <div class="ls-mid"><div id="ls-board" style="grid-template-columns:repeat(${COLS},1fr)"></div></div>
        <div class="ls-foot"><p id="ls-say"></p><div class="ls-bar"><i id="ls-you"></i><i id="ls-foe"></i></div>
        <div class="ls-btns"><button type="button" id="ls-end">End turn</button></div></div>`;
      document.body.appendChild(el);
      open = el;
      const $ = q => el.querySelector(q),
        wait = ms => new Promise(r => setTimeout(r, ms));
      const say = t => ($('#ls-say').textContent = t);
      const key = e => {
        if (e.key !== 'Escape' && !gone) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Escape') leave(null);
      };
      function leave(r) {
        if (gone) return;
        gone = true;
        open = null;
        document.removeEventListener('keydown', key, true);
        el.remove();
        done(r);
      }
      document.addEventListener('keydown', key, true);
      const figure = u => {
        const T = TYPES[u.type];
        let s = '';
        for (let i = 0; i < u.max; i++)
          s += `<img src="${T.img}" alt=""${i < u.n ? '' : ' class="ls-lost"'}>`;
        return `<span class="ls-unit ls-s${u.side}${T.big ? ' ls-big' : ''}${u.done ? ' ls-done' : ''}${sel === u ? ' ls-sel' : ''}" data-u="${u.id}"><span class="ls-figs">${s}</span><em>${T.name}</em><b>${u.n}</b></span>`;
      };
      function draw() {
        const lit = sel ? reach(S, sel) : [],
          hits = sel ? targets(S, sel) : [];
        let h = '';
        for (let y = 0; y < ROWS; y++)
          for (let x = 0; x < COLS; x++) {
            const u = at(S, x, y),
              go = lit.some(p => p.x === x && p.y === y),
              hit = u && hits.includes(u);
            h += `<button type="button" class="ls-sq${crag(x, y) ? ' ls-crag' : ''}${go ? ' ls-go' : ''}${hit ? ' ls-hit' : ''}" data-x="${x}" data-y="${y}" aria-label="${u ? TYPES[u.type].name + ', ' + u.n : crag(x, y) ? 'crag' : 'open ground'}">${u ? figure(u) : ''}</button>`;
          }
        $('#ls-board').innerHTML = h;
        $('#ls-turn').textContent = `Round ${Math.min(S.round, ROUNDS)} of ${ROUNDS}`;
        $('#ls-you').style.width = share(S, 0) * 50 + '%';
        $('#ls-foe').style.width = share(S, 1) * 50 + '%';
        $('#ls-end').disabled = busy || S.side !== 0;
        if (S.side === 0 && !busy)
          $('#ls-end').classList.toggle(
            'ls-ready',
            !S.units.some(u => u.side === 0 && u.n > 0 && !u.done && (!u.moved || targets(S, u).length))
          );
      }
      const nm = u => TYPES[u.type].name;
      function tell(R) {
        if (R.how === 'shoot')
          return (
            `${nm(R.a)} shoot: ${R.w} ${nm(R.b)} down.` +
            (R.broke ? ` They break and run!` : R.dead ? ` That's the last of them.` : '')
          );
        const b = l => (l.length ? ' (' + l.map(q => q[0] + ' +' + q[1]).join(', ') + ')' : '');
        let t = `${nm(R.a)} kill ${R.w}${b(R.ba)}, ${nm(R.b)} kill ${R.back}${b(R.bb)}. `;
        if (R.broke) t += `${nm(R.broke)} rolled ${R.nerve.roll}, needing ${R.nerve.need}: they run!`;
        else if (R.dead) t += `${nm(R.b)} are wiped out!`;
        else if (R.fell) t += `${nm(R.a)} are wiped out!`;
        else if (R.nerve) t += `${nm(R.nerve.u)} hold.`;
        else t += 'Nobody gives.';
        return t;
      }
      async function strike(u, f) {
        const R = act(S, u, f);
        const q = el.querySelector(`[data-u="${f.id}"]`);
        if (q) q.classList.add('ls-shake');
        say(tell(R));
        await wait(S.side ? 1500 : 500);
      }
      async function finish() {
        const r = S.over;
        busy = true;
        draw();
        say(
          r === 'won'
            ? dlg('soldiers.the-goblins-are-swept-off')
            : r === 'draw'
              ? dlg('soldiers.both-armies-limp-home')
              : dlg('soldiers.the-pass-is-lost')
        );
        const b = $('#ls-end');
        b.textContent = 'Put them away';
        b.disabled = false;
        b.classList.add('ls-ready');
        b.onclick = () => leave({ won: r === 'won', draw: r === 'draw' });
      }
      async function foes() {
        busy = true;
        sel = null;
        endTurn(S);
        draw();
        say(`${o.foeName || 'Duv'} studies the table…`);
        await wait(700);
        for (let s; !gone && !S.over && (s = aiStep(S)); ) {
          if (s.to) {
            draw();
            await wait(320);
          }
          if (gone) return;
          if (s.f) await strike(s.u, s.f);
        }
        if (gone) return;
        S.units.forEach(u => (u.passed = false));
        if (!S.over) endTurn(S);
        busy = false;
        if (S.over) return finish();
        draw();
        say('Your turn. Tap a regiment.');
      }
      $('#ls-board').onclick = async e => {
        const q = e.target.closest('.ls-sq');
        if (!q || busy || S.over) return;
        const x = +q.dataset.x,
          y = +q.dataset.y,
          u = at(S, x, y);
        if (sel && u && canHit(S, sel, u)) {
          const me = sel;
          busy = true;
          sel = null;
          await strike(me, u);
          if (gone) return;
          busy = false;
          if (S.over) return finish();
        } else if (sel && !u && reach(S, sel).some(p => p.x === x && p.y === y)) {
          move(S, sel, x, y);
          if (!targets(S, sel).length) sel = null;
          else say('Tap a foe in red to charge.');
        } else if (u) {
          sel = u.side === 0 && !u.done && sel !== u ? u : null;
          const T = TYPES[u.type];
          say(
            `${T.name}, ${u.n}: hits on ${T.hit}+, armour ${T.save}+, moves ${T.mv}, nerve ${T.nerve}${T.shoot ? `, shoots ${T.shoot} squares on ${T.aim}+ if it hasn't moved` : ''}.`
          );
        } else sel = null;
        draw();
      };
      $('#ls-end').onclick = foes;
      $('#ls-x').onclick = () => leave(null);
      $('#ls-help').onclick = () => {
        const old = $('.ls-rules');
        if (old) return old.remove();
        const d = document.createElement('div');
        d.className = 'ls-rules';
        d.innerHTML =
          dlg
            .list('soldiers.rules')
            .map(t => `<p>${t}</p>`)
            .join('') + '<button type="button">Back to the table</button>';
        d.querySelector('button').onclick = () => d.remove();
        el.appendChild(d);
      };
      draw();
      say('Your turn. Tap a regiment, then a gold square to march or a red foe to strike.');
      play._state = () => S;
    });
  }
  const api = Object.assign({ play }, Rules);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LeadSoldiers = api;
})(typeof window !== 'undefined' ? window : globalThis);
