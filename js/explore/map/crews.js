// Warbands: rival gleaner crews who walk the streets, hunt Echoes, ask for tolls and fight (data in
// js/explore_bands.js).
'use strict';

// ── Warbands (js/explore_bands.js): rival gleaner crews on the streets ──
// A crew walks the map's streets (ROAD ground kinds, on a tile grid), now and then making for the nearest
// Echo group to hunt it. Meeting one plays out on the map (CLASH): the odds come from both sides' weight
// (ExploreBands.clashOdds); a winning crew takes the spill and may lose a member, a losing one is broken.
// Toll crews stop you and ask for coin or spill; hostile ones charge. bandState[id] (saved): beaten (time),
// lost (fallen members), purse (pennies), spill, tollUntil, met.
const ROAD_KINDS = 'RMcPfDFYgm';
let roadSet = null,
  roadList = [];
function bandRec(b) {
  const B = window.ExploreBands.BAND_RULES;
  let st = bandState[b.id];
  if (!st || (st.beaten && Date.now() - st.beaten > B.respawnMs)) {
    const met = st && st.met;
    st = bandState[b.id] = {
      lost: [],
      purse: Money.s(B.purse[b.level]) + Math.floor(Math.random() * Money.s(8)),
      spill: {},
      met: !!met
    };
  }
  return st;
}
const aliveOf = (b, st) => b.members.filter((m, i) => !st.lost.includes(i));
function roadsOf() {
  roadSet = new Set();
  roadList = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const k = MAP.ground[r][c];
      if (ROAD_KINDS.includes(k) || (k === 'W' && !wet(c * T + T / 2, r * T + T / 2))) {
        roadSet.add(r * COLS + c);
        roadList.push(r * COLS + c);
      }
    }
}
function roadPath(from, to) {
  // tile indices along the streets, BFS
  const prev = new Map([[from, from]]),
    q = [from];
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    if (c === to) break;
    const x = c % COLS;
    for (const n of [c - COLS, c + COLS, x > 0 ? c - 1 : -1, x < COLS - 1 ? c + 1 : -1])
      if (n >= 0 && roadSet.has(n) && !prev.has(n)) {
        prev.set(n, c);
        q.push(n);
      }
  }
  if (!prev.has(to)) return null;
  const out = [];
  for (let c = to; c !== from; c = prev.get(c))
    out.unshift({
      x: (c % COLS) * T + T / 2 + (Math.random() - 0.5) * 20,
      y: Math.floor(c / COLS) * T + T / 2 + (Math.random() - 0.5) * 14
    });
  return out;
}
const roadIdx = (x, y) => Math.floor(y / T) * COLS + Math.floor(x / T);
function spawnBands() {
  crews = [];
  parley = null;
  clashes = [];
  if (MAP.interior || !window.ExploreBands || isKid()) return;
  const here = window.ExploreBands.BANDS.filter(b => b.map === MAP.id);
  if (!here.length) return;
  roadsOf();
  if (!roadList.length) return;
  const sp = [wiz.x, wiz.y];
  for (const b of here) {
    const st = bandRec(b);
    if (st.beaten) continue;
    const far = roadList.filter(
      c => Math.hypot((c % COLS) * T - sp[0], Math.floor(c / COLS) * T - sp[1]) > 700
    );
    const c = (far.length ? far : roadList)[Math.floor(Math.random() * (far.length || roadList.length))];
    const x = (c % COLS) * T + T / 2,
      y = Math.floor(c / COLS) * T + T / 2;
    crews.push({
      b,
      x,
      y,
      path: null,
      wait: 1 + Math.random() * 2,
      face: 1,
      walk: 0,
      trail: [],
      moving: false,
      clash: null,
      imgs: (b.wizard && chars[b.wizard] ? [chars[b.wizard].sprite] : [])
        .concat(aliveOf(b, st).map(k => (fighters[k] || {}).sprite))
        .filter(Boolean)
        .map(imgOf)
    });
  }
}
function crewFoes(b, st) {
  return aliveOf(b, st).map(k => [k, b.level]);
}
function updateBands(dt) {
  if (!crews.length) return;
  const B = window.ExploreBands.BAND_RULES,
    now = Date.now();
  // a toll crew is waiting on your answer; walk away and that's an answer
  if (parley && el.say.hidden) {
    const c = parley;
    parley = null;
    toast(cap(c.b.name) + ' take that as a no.');
    bandFight(c);
    return;
  }
  for (const c of crews) {
    const st = bandRec(c.b);
    if (c.clash) {
      // fighting Echoes: stand and trade blows, then settle it
      c.clash.t -= dt * 1000;
      c.moving = false;
      if (c.clash.t <= 0) settleClash(c, st);
      continue;
    }
    if (parley === c) continue;
    const d = Math.hypot(wiz.x - c.x, (wiz.y - c.y) * 1.3);
    const wants = grace <= 0 && !(st.tollUntil > now);
    let tx = null,
      ty = null,
      speed = B.wander;
    if (wants && d < (fxOn('shade') ? B.sight * 0.25 : B.sight)) {
      tx = wiz.x;
      ty = wiz.y;
      speed = B.chase;
      c.path = null;
      st.met = true;
    } else {
      if (!c.path || !c.path.length) {
        c.wait -= dt;
        if (c.wait > 0) {
          c.moving = false;
          continue;
        }
        c.wait = 1.5 + Math.random() * 3;
        const from = roadIdx(c.x, c.y);
        let to = null;
        const prey = actors.filter(a => a.e.el && !a.clash);
        if (prey.length && Math.random() < B.hunt) {
          const p = prey.sort(
            (p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)
          )[0];
          let best = null,
            bd = 1e9;
          for (const r of roadList) {
            const dd = Math.hypot((r % COLS) * T + T / 2 - p.x, Math.floor(r / COLS) * T + T / 2 - p.y);
            if (dd < bd) {
              bd = dd;
              best = r;
            }
          }
          to = best;
        } else {
          const near = roadList.filter(r => {
            const dd = Math.hypot((r % COLS) * T - c.x, Math.floor(r / COLS) * T - c.y);
            return dd > T * 6 && dd < T * 22;
          });
          to = near[Math.floor(Math.random() * near.length)];
        }
        if (roadSet.has(from) && to != null) c.path = roadPath(from, to);
        if (!c.path) {
          const r = roadList[Math.floor(Math.random() * roadList.length)];
          c.x = (r % COLS) * T + T / 2;
          c.y = Math.floor(r / COLS) * T + T / 2;
          continue;
        } // off the streets somehow: back on them
      }
      if (c.path && c.path.length) {
        tx = c.path[0].x;
        ty = c.path[0].y;
        if (Math.hypot(tx - c.x, ty - c.y) < 8) {
          c.path.shift();
          continue;
        }
      }
    }
    if (tx == null) {
      c.moving = false;
      continue;
    }
    const dx = tx - c.x,
      dy = ty - c.y,
      len = Math.hypot(dx, dy) || 1,
      step = speed * dt;
    if (speed === B.chase) {
      if (!blocked(c.x + (dx / len) * step, c.y)) c.x += (dx / len) * step;
      if (!blocked(c.x, c.y + (dy / len) * step)) c.y += (dy / len) * step;
    } else {
      c.x += (dx / len) * Math.min(step, len);
      c.y += (dy / len) * Math.min(step, len);
    }
    c.moving = true;
    c.walk += dt * 6;
    if (Math.abs(dx) > 4) c.face = dx > 0 ? 1 : -1;
    c.trail.unshift({ x: c.x, y: c.y });
    if (c.trail.length > 60) c.trail.pop();
    // they reach you
    if (wants && Math.abs(wiz.x - c.x) < B.touch && Math.abs(wiz.y - c.y) < 20) {
      meetBand(c, st);
      return;
    }
    // they reach an Echo group
    for (const a of actors)
      if (a.e.el && !a.clash && Math.hypot(a.x - c.x, a.y - c.y) < 70) {
        c.clash = a.clash = {
          t: B.clashMs,
          a,
          odds: window.ExploreBands.clashOdds(fighters, chars, c.b, aliveOf(c.b, st), a.e.foes)
        };
        clashes.push({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, t0: performance.now(), c });
        c.path = null;
        if (Math.hypot(wiz.x - a.x, wiz.y - a.y) < 700)
          toast(
            cap(c.b.name) +
              ' fall on ' +
              (a.n > 1 ? 'a pack of' : 'an') +
              ' ' +
              a.e.el +
              ' Echo' +
              (a.n > 1 ? 'es' : '') +
              '!'
          );
        break;
      }
  }
}
function settleClash(c, st) {
  const a = c.clash.a,
    win = Math.random() < c.clash.odds,
    close = Math.hypot(wiz.x - c.x, wiz.y - c.y) < 800;
  c.clash = null;
  a.clash = null;
  clashes = clashes.filter(k => k.c !== c);
  if (win) {
    cleared[MAP.id + ':' + a.e.id] = Date.now();
    actors = actors.filter(x => x !== a);
    const got = a.e.foes.reduce((n, [k]) => n + SPILL_YIELD[k.endsWith('_strong') ? 'strong' : 'weak'], 0);
    st.spill[a.e.el] = (st.spill[a.e.el] || 0) + got;
    // the Echoes took someone with them? never the last one standing
    const alive = c.b.members.map((m, i) => i).filter(i => !st.lost.includes(i));
    if (alive.length > 1 && Math.random() < 0.3) {
      st.lost.push(alive[alive.length - 1]);
      c.imgs.pop();
    }
    if (close) toast(cap(c.b.name) + ' break the Echoes and take the spill.');
  } else {
    st.beaten = Date.now();
    crews = crews.filter(x => x !== c);
    if (close) toast('The Echoes tear through ' + c.b.name + '.');
  }
  save();
}
function meetBand(c, st) {
  const B = window.ExploreBands.BAND_RULES,
    b = c.b;
  keys.clear();
  target = null;
  st.met = true;
  if (b.mood === 'hostile') {
    toast(b.leader + ': ' + b.shout);
    bandFight(c);
    return;
  }
  const toll = Money.s(B.toll[b.level]),
    spillHave = Object.values(spill).reduce((x, y) => x + y, 0),
    inSpill = Math.max(1, Math.ceil(toll / Money.s(5)));
  parley = c;
  talkFocus = { x: c.x, y: c.y };
  sayFace = b.wizard ? exploreFaceSrc(b.wizard) : 'portraits/small/' + b.members[0] + '.jpg';
  showDialog(
    b.leader + ', of ' + b.name,
    dlg('meetBand.the-toll-is', { toll: b.toll, toll2: Money.say(toll) }),
    [
      {
        label: dlg('meetBand.pay', { toll: Money.say(toll) }),
        disabled: purse < toll,
        fn: () => {
          parley = null;
          st.robbed = false;
          purse -= toll;
          st.purse += toll;
          st.tollUntil = Date.now() + B.tollMs;
          toast(dlg('meetBand.they-step-aside-pleasure-doing'));
        }
      },
      {
        label: dlg('meetBand.pay-in-spill', { inSpill }),
        disabled: spillHave < inSpill,
        fn: () => {
          parley = null;
          payInSpill(inSpill, st);
          st.tollUntil = Date.now() + B.tollMs;
          toast(dlg('meetBand.they-weigh-the-crystals-and'));
        }
      },
      {
        label: dlg('meetBand.fight'),
        fn: () => {
          parley = null;
          bandFight(c);
        }
      }
    ]
  );
}
function payInSpill(n, st) {
  // the commonest first
  while (n > 0) {
    const k = Object.keys(spill)
      .filter(e => spill[e] > 0)
      .sort((p, q) => spill[q] - spill[p])[0];
    if (!k) break;
    spill[k]--;
    st.spill[k] = (st.spill[k] || 0) + 1;
    n--;
  }
  renderSpill();
}
function bandFight(c) {
  const st = bandRec(c.b);
  fight({
    e: {
      band: c.b,
      crew: c,
      id: 'band:' + c.b.id,
      foes: crewFoes(c.b, st),
      wizard: c.b.wizard && chars[c.b.wizard] ? c.b.wizard : null,
      x: c.x,
      y: c.y
    },
    x: c.x,
    y: c.y
  });
}
function afterBandFight(a, won) {
  if (won) noteDeed('crew');
  const b = a.e.band,
    st = bandRec(b),
    B = window.ExploreBands.BAND_RULES;
  if (won) {
    purse += st.purse;
    const got = [];
    for (const k in st.spill)
      if (st.spill[k] > 0) {
        spill[k] = (spill[k] || 0) + st.spill[k];
        got.push(st.spill[k] + ' ' + SPILL[k][0]);
      }
    toast('+' + Money.say(st.purse) + (got.length ? ', ' + got.join(', ') : '') + ' from ' + b.name);
    st.beaten = Date.now();
    crews = crews.filter(x => x !== a.e.crew);
    if (b.bandit)
      setTimeout(
        () =>
          earnTopper(
            b.bandit.topper,
            b.bandit.name + ' drops a staff as the crew breaks. The head comes off in your hand'
          ),
        900
      );
  } else {
    const g = Math.floor(purse * B.robPurse);
    purse -= g;
    st.purse += g;
    for (const k in spill) {
      const n = Math.floor(spill[k] * B.robSpill);
      spill[k] -= n;
      st.spill[k] = (st.spill[k] || 0) + n;
    }
    setTimeout(
      () => toast(cap(b.name) + ' went through your pockets' + (g ? ': ' + Money.say(g) + ' gone.' : '.')),
      2600
    );
    st.tollUntil = Date.now() + B.tollMs;
    st.robbed = true; // they've had their fill of you for a while
  }
  renderSpill();
}
function drawCrew(c, t) {
  const st = bandState[c.b.id];
  const n = c.imgs.length;
  for (let i = n - 1; i >= 0; i--) {
    // followers trail behind the leader
    const img = c.imgs[i];
    if (!img.complete || !img.naturalWidth) continue;
    const p = i === 0 ? c : c.trail[Math.min(c.trail.length - 1, i * 14)] || c;
    const h = WIZ_H * (i === 0 && c.b.wizard ? 1.0 : 0.96),
      w = (h * img.naturalWidth) / img.naturalHeight,
      bob = c.moving ? Math.abs(Math.sin(c.walk + i)) * 3 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(p.x, p.y - bob);
    if (c.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }
  // the crew's colours over the leader, and its name when you're close
  const d = Math.hypot(wiz.x - c.x, wiz.y - c.y);
  ctx.fillStyle = c.b.col;
  ctx.beginPath();
  ctx.moveTo(c.x - 6, c.y - WIZ_H - 14);
  ctx.lineTo(c.x + 6, c.y - WIZ_H - 14);
  ctx.lineTo(c.x, c.y - WIZ_H - 5);
  ctx.fill();
  if (d < 380) {
    ctx.font = '12px Cinzel, serif';
    ctx.textAlign = 'center';
    const label = cap(c.b.name) + (c.b.mood === 'hostile' ? ' ⚔' : '');
    const w = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(14,10,30,0.8)';
    ctx.fillRect(c.x - w / 2, c.y - WIZ_H - 34, w, 17);
    ctx.fillStyle = c.b.col;
    ctx.fillText(label, c.x, c.y - WIZ_H - 21);
  }
}
function drawClashes(t) {
  // a crew and Echoes trading blows: sparks and steel
  for (const k of clashes) {
    const e = (t - k.t0) / 1000;
    for (let i = 0; i < 6; i++) {
      const a = e * 7 + i * 1.05,
        r = 10 + ((e * 40 + i * 13) % 26);
      ctx.fillStyle = i % 2 ? 'rgba(255,230,160,0.9)' : 'rgba(255,140,60,0.8)';
      ctx.fillRect(k.x + Math.cos(a) * r, k.y - 30 + Math.sin(a) * r * 0.6, 3, 3);
    }
    if (Math.floor(e * 3) % 2 === 0) {
      ctx.font = 'bold 14px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe0a0';
      ctx.fillText('⚔', k.x, k.y - 60);
    }
  }
}
