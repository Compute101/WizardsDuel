// ═══════════════════════════════════════════════════════════════════════════════
//  CUTSCENES ON THE MAP — js/explore_cutscene.js (ExploreCutscene)
//  A short scripted scene played over an Explore map: letterbox bars, a camera that glides between points,
//  title cards, captions in the lower bar, actors (sprites or drawn things) and effects drawn over the
//  night, so their light shows in the dark. Made for the lecturers' second errands (js/explore_colleges.js),
//  the user: the hard quests should be rewarded with something much cooler than text and fighting.
//
//  ExploreCutscene.play(api, steps) → a Promise, resolved when it ends (or is skipped). api is js/explore.js's
//  folkApi. A scene changes nothing in the game itself: the caller does its quest work after it resolves.
//  Steps (each an array, run in order; the blocking ones wait, the rest go straight on):
//    ['bars', on]                        letterbox in / out
//    ['title', text, sub, secs]          a title card (blocks; a tap hurries it)
//    ['cam', x, y, zoom, secs, nowait]   the camera glides there (zoom × the map's fitted zoom)
//    ['camHero', zoom, secs, nowait]     … to the hero, and follows them (lifted too)
//    ['say', name, text]                 a caption in the lower bar (blocks; a tap finishes / closes it)
//    ['wait', secs]
//    ['fx', name, opts]                  an effect from FX below
//    ['dim', v, secs]                    the darkness goes to v
//    ['shake', amount]  ['flash', alpha, colour]
//    ['actor', id, props]                add or change an actor {x, y, img | src | draw(ctx,t,a), h, alpha, face, over, glow}
//    ['move', id, x, y, secs, nowait]    ['afade', id, alpha, secs, nowait]   ['drop', id]
//    ['lift', px, secs, nowait]          raise the hero off the ground (and down again with 0)
//    ['call', fn]                        anything else (fn(api))
// ═══════════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';
  const T = 64;
  const GLYPHS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];
  const ECOL = {
    fire: '#ff8a3a',
    water: '#4aa8e0',
    air: '#d8f0f8',
    earth: '#d0a060',
    lightning: '#a8c0ff',
    ice: '#b8e8ff',
    arcane: '#6a8aff',
    dark: '#b070f0',
    dispel: '#ff88cc',
    gold: '#ffd36a'
  };
  const TYPE_CPS = 40;
  const HOLD = len => 1.6 + len * 0.034; // seconds a caption stays once typed
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const imgs = {};
  function img(src) {
    if (!src) return null;
    if (imgs[src]) return imgs[src].complete && imgs[src].naturalWidth ? imgs[src] : null;
    const i = new Image();
    i.src = src;
    imgs[src] = i;
    return null;
  }
  function rgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  let S = null;

  function play(api, steps) {
    if (S) end(true);
    return new Promise(resolve => {
      const p = api.wizPos();
      const base = api.darkness ? api.darkness() : 0;
      S = {
        api,
        steps: steps.filter(Boolean),
        i: 0,
        cur: null,
        t: 0,
        resolve,
        fx: [],
        parts: [],
        actors: {},
        bars: 0,
        barsGoal: 0,
        title: null,
        cap: null,
        cam: { x: p.x, y: p.y - 40, z: 1 },
        camMove: null,
        followHero: false,
        dimV: base,
        dimGoal: base,
        dimRate: 1,
        base,
        shakeV: 0,
        flash: 0,
        flashCol: '#ffffff',
        lift: 0,
        liftMove: null,
        ending: 0,
        skipBtn: null
      };
      api.scene(scene);
      const root = document.getElementById('explore-screen');
      if (root) {
        root.classList.add('ex-cut'); // the top bar and the chips step aside (css/style.css)
        const b = document.createElement('button');
        b.className = 'ex-btn ex-cut-skip';
        b.type = 'button';
        b.textContent = 'Skip ⏭';
        b.style.cssText = 'position:absolute;right:12px;top:12px;z-index:6;font-size:13px;';
        b.onclick = e => {
          e.stopPropagation();
          skip();
        };
        root.appendChild(b);
        S.skipBtn = b;
      }
    });
  }

  // ── the scene js/explore.js runs ──
  const scene = {
    update(dt) {
      if (S) step(Math.min(0.1, dt) * (API.speed || 1));
    },
    actors() {
      if (!S) return [];
      return Object.values(S.actors)
        .filter(a => !a.over)
        .map(a => ({ y: a.y, draw: (c, t) => drawActor(c, t, a) }));
    },
    over(ctx, t, view) {
      if (S) drawOver(ctx, t, view);
    },
    cam(vw, vh, bz) {
      if (!S) return null;
      return { x: S.cam.x, y: S.cam.y, zoom: bz * S.cam.z };
    },
    dim() {
      return S ? S.dimV : 0;
    },
    shake() {
      return S ? S.shakeV : 0;
    },
    tap() {
      if (!S) return;
      if (S.cap) {
        if (S.cap.shown < S.cap.text.length) S.cap.shown = S.cap.text.length;
        else S.cap.left = 0;
      } else if (S.title && S.cur && S.cur.kind === 'title') S.cur.left = Math.min(S.cur.left, 0.4);
    },
    skip() {
      skip();
    }
  };

  function skip() {
    if (!S || S.ending) return;
    S.i = S.steps.length;
    S.cur = null;
    S.cap = null;
    S.title = null;
    S.barsGoal = 0;
    S.ending = 0.001;
  }
  function end(now) {
    if (!S) return;
    const s = S;
    S = null;
    if (s.skipBtn) s.skipBtn.remove();
    const root = document.getElementById('explore-screen');
    if (root) root.classList.remove('ex-cut');
    if (s.api.liftHero) s.api.liftHero(0);
    s.api.scene(null);
    s.resolve(!now);
  }

  // ── the step machine ──
  function step(dt) {
    S.t += dt;
    // easing values
    S.bars += (S.barsGoal - S.bars) * Math.min(1, dt * 4);
    S.dimV += (S.dimGoal - S.dimV) * Math.min(1, dt * S.dimRate);
    S.shakeV = Math.max(0, S.shakeV - dt * 14);
    S.flash = Math.max(0, S.flash - dt * 2.2);
    // camera
    const hp = S.api.wizPos();
    if (S.camMove) {
      const m = S.camMove;
      m.t += dt;
      const k = ease(clamp(m.t / m.dur, 0, 1));
      const tx = m.hero ? hp.x : m.x,
        ty = m.hero ? hp.y - 40 - S.lift : m.y;
      S.cam.x = m.fx + (tx - m.fx) * k;
      S.cam.y = m.fy + (ty - m.fy) * k;
      S.cam.z = m.fz + (m.z - m.fz) * k;
      if (k >= 1) {
        S.camMove = null;
        S.followHero = !!m.hero;
      }
    } else if (S.followHero) {
      S.cam.x += (hp.x - S.cam.x) * Math.min(1, dt * 5);
      S.cam.y += (hp.y - 40 - S.lift - S.cam.y) * Math.min(1, dt * 5);
    }
    // the hero raised
    if (S.liftMove) {
      const m = S.liftMove;
      m.t += dt;
      const k = ease(clamp(m.t / m.dur, 0, 1));
      S.lift = m.from + (m.to - m.from) * k;
      if (k >= 1) S.liftMove = null;
    }
    if (S.api.liftHero) S.api.liftHero(S.lift + (S.lift > 4 ? Math.sin(S.t * 2.2) * 4 : 0));
    // actors moving and fading
    for (const a of Object.values(S.actors)) {
      if (a.mv) {
        a.mv.t += dt;
        const k = ease(clamp(a.mv.t / a.mv.dur, 0, 1));
        a.x = a.mv.fx + (a.mv.x - a.mv.fx) * k;
        a.y = a.mv.fy + (a.mv.y - a.mv.fy) * k;
        if (k >= 1) a.mv = null;
      }
      if (a.fd) {
        a.fd.t += dt;
        const k = clamp(a.fd.t / a.fd.dur, 0, 1);
        a.alpha = a.fd.from + (a.fd.to - a.fd.from) * k;
        if (k >= 1) {
          a.fd = null;
          if (a.alpha <= 0 && a.dropAtZero) delete S.actors[a.id];
        }
      }
      if (a.update) a.update(dt, a);
    }
    // effects and particles
    for (const f of S.fx) {
      f.t += dt;
      if (f.update) f.update(dt, f);
    }
    S.fx = S.fx.filter(f => f.t < f.dur);
    for (const p of S.parts) {
      p.life -= dt;
      p.vx *= 1 - (p.drag || 0) * dt;
      p.vy *= 1 - (p.drag || 0) * dt;
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.rot != null) p.rot += (p.spin || 0) * dt;
    }
    S.parts = S.parts.filter(p => p.life > 0);
    if (S.parts.length > 900) S.parts.splice(0, S.parts.length - 900);
    // the caption
    if (S.cap) {
      const c = S.cap;
      if (c.shown < c.text.length) c.shown = Math.min(c.text.length, c.shown + dt * TYPE_CPS);
      else {
        c.left -= dt;
        if (c.left <= 0) S.cap = null;
      }
    }
    if (S.title) {
      S.title.t += dt;
    }
    // ending
    if (S.ending) {
      S.ending += dt;
      if (S.ending > 0.6) end();
      return;
    }
    // the next step
    for (let guard = 0; guard < 40; guard++) {
      if (S.cur) {
        if (!S.cur.done()) break;
        S.cur = null;
      }
      if (S.i >= S.steps.length) {
        S.barsGoal = 0;
        S.title = null;
        S.ending = 0.001;
        return;
      }
      S.cur = start(S.steps[S.i++]);
    }
  }

  const now = () => ({ done: () => true });
  function start(s) {
    const [kind, a, b, c, d, e] = s;
    switch (kind) {
      case 'bars':
        S.barsGoal = a ? 1 : 0;
        return now();
      case 'title': {
        const st = { kind: 'title', left: c || 3 };
        S.title = { text: a, sub: b || '', t: 0, left: st.left };
        let last = S.t;
        st.done = () => {
          st.left -= S.t - last;
          last = S.t;
          if (S.title) S.title.left = st.left;
          if (st.left <= 0) {
            S.title = null;
            return true;
          }
          return false;
        };
        return st;
      }
      case 'cam':
      case 'camHero': {
        const hero = kind === 'camHero';
        const m = hero
          ? { hero: true, z: a || 1, dur: b || 1.5, nowait: c }
          : { x: a, y: b, z: c || 1, dur: d || 1.5, nowait: e };
        Object.assign(m, { t: 0, fx: S.cam.x, fy: S.cam.y, fz: S.cam.z });
        S.followHero = false;
        if (m.dur <= 0) m.dur = 0.001;
        S.camMove = m;
        return m.nowait ? now() : { done: () => !S.camMove };
      }
      case 'say': {
        const text = String(b || '');
        S.cap = { name: a || '', text, shown: 0, left: HOLD(text.length) };
        const mine = S.cap;
        return { done: () => S.cap !== mine };
      }
      case 'wait': {
        let left = a || 1;
        const t0 = S.t;
        return { done: () => S.t - t0 >= left };
      }
      case 'fx': {
        const f = FX[a];
        if (f) f(b || {});
        return now();
      }
      case 'dim':
        S.dimGoal = a;
        S.dimRate = b ? 3 / b : 1.5;
        return now();
      case 'shake':
        S.shakeV = Math.max(S.shakeV, a || 8);
        return now();
      case 'flash':
        S.flash = a == null ? 0.8 : a;
        S.flashCol = b || '#ffffff';
        return now();
      case 'actor': {
        const old = S.actors[a] || { id: a, alpha: 1, face: 1, h: 62 };
        S.actors[a] = Object.assign(old, b || {});
        if (S.actors[a].src) img(S.actors[a].src);
        return now();
      }
      case 'move': {
        const ac = S.actors[a];
        if (!ac) return now();
        ac.mv = { t: 0, dur: d || 1, fx: ac.x, fy: ac.y, x: b, y: c };
        return e ? now() : { done: () => !ac.mv };
      }
      case 'afade': {
        const ac = S.actors[a];
        if (!ac) return now();
        ac.fd = { t: 0, dur: c || 1, from: ac.alpha, to: b };
        ac.dropAtZero = b <= 0;
        return d ? now() : { done: () => !ac.fd };
      }
      case 'drop':
        delete S.actors[a];
        return now();
      case 'lift':
        S.liftMove = { t: 0, dur: b || 1.5, from: S.lift, to: a || 0 };
        return c ? now() : { done: () => !S.liftMove };
      case 'call':
        try {
          a(S.api);
        } catch (err) {
          console.error(err);
        }
        return now();
    }
    return now();
  }

  // ── particles ──
  function part(p) {
    p.max = p.life;
    S.parts.push(p);
    return p;
  }
  function mk(o) {
    const f = Object.assign({ t: 0, dur: 1, add: true }, o);
    S.fx.push(f);
    return f;
  }
  const env = (k, a, b) => Math.min(1, k / (a || 0.15), (1 - k) / (b || 0.25)); // fade in and out over a 0–1 life
  function heroAt() {
    const p = S.api.wizPos();
    return { x: p.x, y: p.y - S.lift };
  }

  // ── the effects ──
  const FX = {
    // a soft light, pulsing
    glow(o) {
      mk({
        dur: o.dur || 2,
        draw(c, k, t) {
          const p = o.hero ? heroAt() : o;
          const yy = p.y + (o.hero ? -(o.dy || 30) : 0);
          const r = (o.r || 60) * (1 + Math.sin(t * (o.pulse || 3)) * 0.08);
          const a = env(k, o.in || 0.2, o.out || 0.3) * (o.a || 0.8);
          const g = c.createRadialGradient(p.x, yy, 0, p.x, yy, r);
          g.addColorStop(0, rgba(o.col || '#ffd080', a));
          g.addColorStop(0.4, rgba(o.col || '#ffd080', a * 0.45));
          g.addColorStop(1, rgba(o.col || '#ffd080', 0));
          c.fillStyle = g;
          c.beginPath();
          c.arc(p.x, yy, r, 0, Math.PI * 2);
          c.fill();
        }
      });
    },
    // rising sparks
    embers(o) {
      let acc = 0;
      mk({
        dur: o.dur || 2,
        update(dt, f) {
          acc += dt * (o.rate || 40);
          while (acc >= 1) {
            acc--;
            const p = o.hero ? heroAt() : o;
            part({
              x: p.x + rnd(-1, 1) * (o.w || 30),
              y: p.y - (o.hero ? 30 : 0) + rnd(-6, 6),
              vx: rnd(-20, 20),
              vy: -rnd(30, o.up || 120),
              g: o.g || -10,
              drag: 0.6,
              life: rnd(0.6, 1.6),
              r: rnd(1.2, 3),
              col: Math.random() < 0.3 ? '#fff1b0' : o.col || '#ff9a3a',
              add: true
            });
          }
        },
        draw() {}
      });
    },
    // a column of light or fire
    pillar(o) {
      mk({
        dur: o.dur || 2,
        update(dt) {
          if (Math.random() < dt * 40)
            part({
              x: o.x + rnd(-1, 1) * (o.w || 40) * 0.4,
              y: o.y - rnd(0, o.h || 220),
              vx: rnd(-15, 15),
              vy: -rnd(60, 160),
              life: rnd(0.4, 1),
              r: rnd(1.5, 3.5),
              col: Math.random() < 0.4 ? '#fff4c0' : o.col || '#ff8a3a',
              add: true
            });
        },
        draw(c, k, t) {
          const a = env(k, 0.12, 0.4),
            w = (o.w || 40) * (0.7 + 0.3 * Math.sin(t * 17)) * (0.6 + 0.4 * Math.min(1, k * 5)),
            h = (o.h || 220) * Math.min(1, k * 4);
          const g = c.createLinearGradient(o.x, o.y, o.x, o.y - h);
          g.addColorStop(0, rgba('#fff4d0', a));
          g.addColorStop(0.3, rgba(o.col || '#ff8a3a', a * 0.85));
          g.addColorStop(1, rgba(o.col || '#ff8a3a', 0));
          c.fillStyle = g;
          c.beginPath();
          c.moveTo(o.x - w / 2, o.y);
          c.quadraticCurveTo(o.x - w * 0.8, o.y - h * 0.5, o.x - w * 0.15, o.y - h);
          c.lineTo(o.x + w * 0.15, o.y - h);
          c.quadraticCurveTo(o.x + w * 0.8, o.y - h * 0.5, o.x + w / 2, o.y);
          c.fill();
          const r = w * 2.2,
            gg = c.createRadialGradient(o.x, o.y - 10, 0, o.x, o.y - 10, r);
          gg.addColorStop(0, rgba(o.col || '#ff8a3a', a * 0.7));
          gg.addColorStop(1, rgba(o.col || '#ff8a3a', 0));
          c.fillStyle = gg;
          c.fillRect(o.x - r, o.y - 10 - r, r * 2, r * 2);
        }
      });
    },
    // a shockwave
    ring(o) {
      mk({
        dur: o.dur || 0.8,
        draw(c, k) {
          const r = (o.r || 90) * ease(k);
          c.strokeStyle = rgba(o.col || '#ffffff', (1 - k) * (o.a || 0.9));
          c.lineWidth = (o.lw || 5) * (1 - k) + 1;
          c.beginPath();
          c.ellipse(o.x, o.y, r, r * (o.flat || 0.4), 0, 0, Math.PI * 2);
          c.stroke();
        }
      });
    },
    burst(o) {
      for (let i = 0; i < (o.n || 30); i++) {
        const a = Math.random() * Math.PI * 2,
          sp = rnd(0.3, 1) * (o.speed || 200);
        part({
          x: o.x,
          y: o.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp * (o.flat || 1) - (o.up || 0),
          g: o.g == null ? 120 : o.g,
          drag: 1.2,
          life: rnd(0.5, o.life || 1.2),
          r: rnd(1.5, o.size || 3.5),
          col: Math.random() < 0.3 ? '#ffffff' : o.col || '#ffd36a',
          add: true,
          glyph: o.glyphs ? o.glyphs[i % o.glyphs.length] : null
        });
      }
    },
    // a forked bolt, redrawn as it flickers
    bolt(o) {
      let path = null,
        last = -1;
      mk({
        dur: o.dur || 0.6,
        draw(c, k, t) {
          const step = Math.floor(t * (o.flick || 18));
          if (step !== last || !path) {
            last = step;
            path = jag(o.x0, o.y0, o.x1, o.y1, o.branches == null ? 3 : o.branches);
          }
          const a = (1 - k) * 0.6 + (step % 2 ? 0.4 : 0.15);
          for (const seg of path) {
            c.strokeStyle = rgba(o.col || '#a8c0ff', a * (seg.main ? 0.55 : 0.35));
            c.lineWidth = (o.w || 5) * (seg.main ? 3 : 1.4);
            line(c, seg.pts);
            c.strokeStyle = rgba('#ffffff', a);
            c.lineWidth = (o.w || 5) * (seg.main ? 0.9 : 0.4);
            line(c, seg.pts);
          }
        }
      });
    },
    // a dark storm cloud gathering
    cloud(o) {
      const puffs = [];
      for (let i = 0; i < 22; i++)
        puffs.push({
          a: Math.random() * 6.28,
          d: rnd(0.2, 1),
          r: rnd(0.25, 0.5),
          sp: rnd(0.3, 0.8) * (Math.random() < 0.5 ? -1 : 1)
        });
      mk({
        dur: o.dur || 4,
        add: false,
        draw(c, k, t) {
          const R = o.r || 140,
            a = env(k, 0.25, 0.25);
          const grow = Math.min(1, k * 3);
          for (const p of puffs) {
            const ang = p.a + t * p.sp,
              d = p.d * R * (1.6 - 0.6 * grow);
            const x = o.x + Math.cos(ang) * d,
              y = o.y + Math.sin(ang) * d * 0.35;
            c.fillStyle = `rgba(28,30,48,${0.55 * a})`;
            c.beginPath();
            c.arc(x, y, p.r * R, 0, Math.PI * 2);
            c.fill();
          }
          if (Math.random() < 0.15) {
            c.globalCompositeOperation = 'lighter';
            c.fillStyle = rgba('#a8c0ff', 0.18 * a);
            c.beginPath();
            c.ellipse(o.x + rnd(-R, R) * 0.5, o.y, R * 0.6, R * 0.25, 0, 0, Math.PI * 2);
            c.fill();
          }
        }
      });
    },
    // glyphs written in light, one after another
    glyphs(o) {
      const list = o.list || [];
      mk({
        dur: o.dur || 4,
        draw(c, k, t) {
          const n = list.length,
            gap = o.gap || 46,
            size = o.size || 40;
          for (let i = 0; i < n; i++) {
            const at = (o.stagger == null ? 0.35 : o.stagger) * i;
            if (t < at) continue;
            const kk = clamp((t - at) / 0.35, 0, 1);
            const a = Math.min(kk, env(k, 0.01, 0.2));
            const ch = typeof list[i] === 'number' ? GLYPHS[list[i]] : list[i];
            const x = o.x + (i - (n - 1) / 2) * gap,
              y = o.y - (o.rise || 10) * (t / (o.dur || 4));
            c.font = `${size * (1.4 - 0.4 * kk)}px serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.shadowColor = o.col || '#a8c0ff';
            c.shadowBlur = 18;
            c.fillStyle = rgba(o.col || '#a8c0ff', a);
            c.fillText(ch, x, y);
            c.shadowBlur = 0;
            c.fillStyle = rgba('#ffffff', a * 0.8);
            c.font = `${size * (1.4 - 0.4 * kk) * 0.92}px serif`;
            c.fillText(ch, x, y);
          }
        }
      });
    },
    // words in the air (a ghost's writing)
    words(o) {
      mk({
        dur: o.dur || 3,
        draw(c, k) {
          const a = env(k, 0.25, 0.3);
          c.font = `italic ${o.size || 20}px "IM Fell English", Georgia, serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.shadowColor = o.col || '#6a8aff';
          c.shadowBlur = 14;
          c.fillStyle = rgba(o.col || '#6a8aff', a);
          c.fillText(o.text, o.x, o.y - k * (o.rise || 12));
          c.shadowBlur = 0;
          c.fillStyle = rgba('#ffffff', a * 0.7);
          c.fillText(o.text, o.x, o.y - k * (o.rise || 12));
        }
      });
    },
    // motes flowing from one point to another, on an arc
    stream(o) {
      let acc = 0;
      const motes = [];
      mk({
        dur: o.dur || 2,
        update(dt, f) {
          if (f.t < (o.dur || 2) - (o.travel || 1)) {
            acc += dt * (o.rate || 30);
            while (acc >= 1) {
              acc--;
              motes.push({ u: 0, j: rnd(-1, 1), sp: rnd(0.8, 1.2) });
            }
          }
          for (const m of motes) m.u += (dt / (o.travel || 1)) * m.sp;
          for (let i = motes.length - 1; i >= 0; i--) if (motes[i].u >= 1) motes.splice(i, 1);
        },
        draw(c) {
          const a0 = o.fromHero ? heroAt() : { x: o.x0, y: o.y0 },
            b0 = o.toHero ? heroAt() : { x: o.x1, y: o.y1 };
          const ay = a0.y - (o.fromHero ? 30 : 0),
            by = b0.y - (o.toHero ? 30 : 0);
          for (const m of motes) {
            const u = m.u,
              x = a0.x + (b0.x - a0.x) * u + m.j * 10 * Math.sin(u * Math.PI),
              y = ay + (by - ay) * u - Math.sin(u * Math.PI) * (o.arc || 60) + m.j * 8;
            c.fillStyle = rgba(o.col || '#ffd36a', 0.9 * Math.sin(u * Math.PI) + 0.1);
            c.beginPath();
            c.arc(x, y, o.r || 3, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = rgba(o.col || '#ffd36a', 0.25);
            c.beginPath();
            c.arc(x, y, (o.r || 3) * 3, 0, Math.PI * 2);
            c.fill();
          }
        }
      });
    },
    // things circling a point, spiralling in at the end (books, motes)
    orbit(o) {
      const items = [];
      for (let i = 0; i < (o.n || 10); i++)
        items.push({
          a: (i / (o.n || 10)) * 6.28,
          r: rnd(0.75, 1.15),
          h: rnd(-1, 1),
          col: o.cols ? o.cols[i % o.cols.length] : o.col || '#6a8aff'
        });
      mk({
        dur: o.dur || 4,
        add: !o.books,
        draw(c, k, t) {
          const p = o.hero ? heroAt() : o;
          const cy = p.y - (o.dy || 0);
          const spin = t * (o.speed || 2.2);
          const shrink = o.inward ? 1 - ease(clamp((k - 0.65) / 0.35, 0, 1)) : 1;
          const a = Math.min(1, k * 5) * (o.inward ? 1 : env(k, 0.1, 0.2));
          for (const it of items) {
            const ang = it.a + spin,
              R = (o.r || 80) * it.r * shrink;
            const x = p.x + Math.cos(ang) * R,
              y = cy + Math.sin(ang) * R * (o.flat || 0.45) + it.h * 12 * shrink;
            if (o.books) {
              c.save();
              c.globalAlpha = a;
              c.translate(x, y);
              c.rotate(Math.sin(t * 3 + it.a) * 0.5);
              const flap = Math.abs(Math.sin(t * 8 + it.a));
              c.fillStyle = it.col;
              c.fillRect(-9, -6, 9 * flap + 2, 12);
              c.fillRect(-1, -6, 9 * flap + 2, 12);
              c.fillStyle = '#f2e6c8';
              c.fillRect(-8 * flap, -5, 16 * flap + 1, 10);
              c.restore();
              c.save();
              c.globalCompositeOperation = 'lighter';
              c.fillStyle = rgba('#6a8aff', 0.12 * a);
              c.beginPath();
              c.arc(x, y, 18, 0, 6.28);
              c.fill();
              c.restore();
            } else {
              c.fillStyle = rgba(it.col, a);
              c.beginPath();
              c.arc(x, y, o.size || 4, 0, 6.28);
              c.fill();
              c.fillStyle = rgba(it.col, a * 0.25);
              c.beginPath();
              c.arc(x, y, (o.size || 4) * 3, 0, 6.28);
              c.fill();
            }
          }
        }
      });
    },
    // wind streaks (rising, or across)
    wind(o) {
      let acc = 0;
      const streaks = [];
      mk({
        dur: o.dur || 3,
        update(dt) {
          acc += dt * (o.rate || 25);
          while (acc >= 1) {
            acc--;
            const p = o.hero ? heroAt() : o;
            streaks.push({
              x: p.x + rnd(-1, 1) * (o.w || 80),
              y: p.y + rnd(-1, 1) * (o.h || 40) - (o.hero ? 30 : 0),
              l: rnd(20, 60),
              t: 0,
              life: rnd(0.4, 0.9),
              sp: rnd(250, 450)
            });
          }
          for (const s of streaks) {
            s.t += dt;
            if (o.up) s.y -= s.sp * dt;
            else s.x += s.sp * dt;
          }
          for (let i = streaks.length - 1; i >= 0; i--)
            if (streaks[i].t > streaks[i].life) streaks.splice(i, 1);
        },
        draw(c) {
          c.lineCap = 'round';
          for (const s of streaks) {
            const a = Math.sin((s.t / s.life) * Math.PI) * 0.7;
            c.strokeStyle = rgba(o.col || '#e8f6ff', a);
            c.lineWidth = 2;
            c.beginPath();
            if (o.up) {
              c.moveTo(s.x, s.y);
              c.quadraticCurveTo(s.x + 6, s.y + s.l / 2, s.x, s.y + s.l);
            } else {
              c.moveTo(s.x, s.y);
              c.quadraticCurveTo(s.x - s.l / 2, s.y - 5, s.x - s.l, s.y);
            }
            c.stroke();
          }
        }
      });
    },
    // a ward's sphere round the hero (or a point)
    bubble(o) {
      mk({
        dur: o.dur || 4,
        draw(c, k, t) {
          const p = o.hero ? heroAt() : o;
          const cy = p.y - (o.dy || 32);
          const R = (o.r || 46) * (0.6 + 0.4 * Math.min(1, k * 6)),
            a = env(k, 0.08, 0.15);
          const g = c.createRadialGradient(p.x, cy, R * 0.2, p.x, cy, R);
          g.addColorStop(0, rgba(o.col || '#d8f0f8', 0.04 * a));
          g.addColorStop(0.85, rgba(o.col || '#d8f0f8', 0.22 * a));
          g.addColorStop(1, rgba(o.col || '#d8f0f8', 0.55 * a));
          c.fillStyle = g;
          c.beginPath();
          c.arc(p.x, cy, R, 0, 6.28);
          c.fill();
          c.strokeStyle = rgba('#ffffff', 0.5 * a);
          c.lineWidth = 1.5;
          for (let i = 0; i < 3; i++) {
            const s = t * (1.5 + i * 0.6) + i * 2;
            c.beginPath();
            c.ellipse(p.x, cy, R * 0.92, R * (0.25 + i * 0.2), s * 0.2, s, s + 2.2);
            c.stroke();
          }
        }
      });
    },
    // the northern lights across the top of the view
    aurora(o) {
      mk({
        dur: o.dur || 6,
        draw(c, k, t, v) {
          const a = env(k, 0.2, 0.25) * (o.a || 0.5);
          const cols = o.cols || ['#58ffb0', '#8a6aff'];
          for (let band = 0; band < cols.length; band++) {
            c.beginPath();
            const y0 = v.y + v.h * (0.12 + band * 0.08);
            for (let i = 0; i <= 40; i++) {
              const x = v.x + (v.w * i) / 40;
              const y = y0 + Math.sin(i * 0.35 + t * (0.6 + band * 0.3)) * v.h * 0.04;
              i ? c.lineTo(x, y) : c.moveTo(x, y);
            }
            for (let i = 40; i >= 0; i--) {
              const x = v.x + (v.w * i) / 40;
              const y = y0 + v.h * 0.16 + Math.sin(i * 0.3 + t * 0.5 + band) * v.h * 0.05;
              c.lineTo(x, y);
            }
            const g = c.createLinearGradient(0, y0, 0, y0 + v.h * 0.2);
            g.addColorStop(0, rgba(cols[band], a));
            g.addColorStop(1, rgba(cols[band], 0));
            c.fillStyle = g;
            c.fill();
          }
        }
      });
    },
    // snow (or ash) over the whole view
    snow(o) {
      const flakes = [];
      for (let i = 0; i < (o.n || 90); i++)
        flakes.push({ u: Math.random(), v: Math.random(), s: rnd(0.4, 1), w: Math.random() * 6 });
      mk({
        dur: o.dur || 5,
        add: false,
        draw(c, k, t, v) {
          const a = env(k, 0.15, 0.2);
          c.fillStyle = rgba(o.col || '#ffffff', 0.8 * a);
          for (const f of flakes) {
            const x = v.x + ((f.u + Math.sin(t * 0.8 + f.w) * 0.02 + t * (o.drift || 0.03)) % 1) * v.w,
              y = v.y + ((f.v + t * 0.07 * f.s) % 1) * v.h;
            c.beginPath();
            c.arc(x, y, 1.5 * f.s + 0.5, 0, 6.28);
            c.fill();
          }
        }
      });
    },
    // threads unravelling outwards in spirals
    unravel(o) {
      const th = [];
      for (let i = 0; i < (o.n || 14); i++) th.push({ a: rnd(0, 6.28), sp: rnd(1.2, 2.4), l: rnd(0.6, 1) });
      mk({
        dur: o.dur || 2.5,
        draw(c, k) {
          const a = env(k, 0.1, 0.4);
          c.lineCap = 'round';
          for (const s of th) {
            c.strokeStyle = rgba(o.col || '#b070f0', a * 0.85);
            c.lineWidth = 2;
            c.beginPath();
            const len = 26 * s.l;
            for (let j = 0; j <= len; j++) {
              const u = j / len,
                d = (o.r || 120) * k * (0.2 + u * 0.8),
                ang = s.a + k * s.sp * 3 + u * 2.4;
              const x = o.x + Math.cos(ang) * d,
                y = o.y + Math.sin(ang) * d * 0.6;
              j ? c.lineTo(x, y) : c.moveTo(x, y);
            }
            c.stroke();
          }
        }
      });
    },
    // a dotted line of light drawn out along points (a chart's course)
    trail(o) {
      const pts = o.pts || [];
      let L = 0;
      const seg = [];
      for (let i = 1; i < pts.length; i++) {
        const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        seg.push(d);
        L += d;
      }
      mk({
        dur: o.dur || 4,
        draw(c, k, t) {
          const drawn = L * Math.min(1, k / 0.6),
            a = env(k, 0.02, 0.2);
          let run = 0;
          for (let i = 1; i < pts.length; i++) {
            const [x0, y0] = pts[i - 1],
              [x1, y1] = pts[i];
            for (let s = 0; s < seg[i - 1]; s += 14) {
              if (run + s > drawn) return;
              const u = s / seg[i - 1],
                x = x0 + (x1 - x0) * u,
                y = y0 + (y1 - y0) * u;
              const tw = 0.6 + 0.4 * Math.sin(t * 6 - (run + s) * 0.05);
              c.fillStyle = rgba(o.col || '#ffd36a', a * tw);
              c.beginPath();
              c.arc(x, y, 3, 0, 6.28);
              c.fill();
              c.fillStyle = rgba(o.col || '#ffd36a', a * 0.2 * tw);
              c.beginPath();
              c.arc(x, y, 9, 0, 6.28);
              c.fill();
            }
            run += seg[i - 1];
          }
        }
      });
    },
    // lamps lighting one after another along points
    lamps(o) {
      (o.pts || []).forEach((p, i) => {
        const at = (o.gap || 0.35) * i;
        mk({
          dur: (o.dur || 5) - at + 0.001,
          t: 0,
          delay: at,
          draw(c, k, t) {
            const tt = t - 0; // the effect's own time
            const a = Math.min(1, tt * 3) * env(k, 0.01, 0.2);
            const r = (o.r || 46) * (1 + Math.sin(tt * 7 + i) * 0.06);
            const g = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
            g.addColorStop(0, rgba('#fff4c0', 0.9 * a));
            g.addColorStop(0.25, rgba(o.col || '#ffb050', 0.55 * a));
            g.addColorStop(1, rgba(o.col || '#ffb050', 0));
            c.fillStyle = g;
            c.beginPath();
            c.arc(p[0], p[1], r, 0, 6.28);
            c.fill();
          }
        });
        if (at) {
          // hold it back by starting its clock negative
          const f = S.fx[S.fx.length - 1];
          f.t = -at;
          f.dur = o.dur || 5;
          const dr = f.draw;
          f.draw = (c, k, t, v) => {
            if (f.t < 0) return;
            dr(c, clamp(f.t / (f.dur - at), 0, 1), f.t, v);
          };
        }
      });
    },
    // a beam of light from one point to another, which may sweep to a second end
    beam(o) {
      mk({
        dur: o.dur || 2.5,
        draw(c, k, t) {
          const a = env(k, 0.15, 0.25);
          const u = o.x2 != null ? ease(clamp((k - 0.2) / 0.6, 0, 1)) : 0;
          const ex = o.x1 + ((o.x2 == null ? o.x1 : o.x2) - o.x1) * u,
            ey = o.y1 + ((o.y2 == null ? o.y1 : o.y2) - o.y1) * u;
          const w = (o.w || 14) * (0.85 + 0.15 * Math.sin(t * 20));
          c.lineCap = 'round';
          c.strokeStyle = rgba(o.col || '#ffd36a', 0.25 * a);
          c.lineWidth = w * 2.5;
          line(c, [
            [o.x0, o.y0],
            [ex, ey]
          ]);
          c.strokeStyle = rgba(o.col || '#ffd36a', 0.7 * a);
          c.lineWidth = w;
          line(c, [
            [o.x0, o.y0],
            [ex, ey]
          ]);
          c.strokeStyle = rgba('#ffffff', 0.8 * a);
          c.lineWidth = w * 0.3;
          line(c, [
            [o.x0, o.y0],
            [ex, ey]
          ]);
        }
      });
    },
    // drifting mist
    mist(o) {
      const blobs = [];
      for (let i = 0; i < 14; i++)
        blobs.push({ x: rnd(-1, 1), y: rnd(-1, 1), r: rnd(0.3, 0.6), s: rnd(5, 18) });
      mk({
        dur: o.dur || 6,
        add: false,
        draw(c, k, t) {
          const a = env(k, 0.2, 0.25) * (o.a || 0.25);
          for (const b of blobs) {
            const x = o.x + b.x * (o.w || 300) + t * b.s,
              y = o.y + b.y * (o.h || 80);
            const r = b.r * (o.h || 80) * 2;
            const g = c.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, rgba(o.col || '#cfe6f0', a));
            g.addColorStop(1, rgba(o.col || '#cfe6f0', 0));
            c.fillStyle = g;
            c.fillRect(x - r, y - r, r * 2, r * 2);
          }
        }
      });
    },
    // grit falling (from a stone face)
    dust(o) {
      let acc = 0;
      mk({
        dur: o.dur || 2,
        update(dt) {
          acc += dt * (o.rate || 60);
          while (acc >= 1) {
            acc--;
            part({
              x: o.x + rnd(-1, 1) * (o.w || 80),
              y: o.y + rnd(-10, 10),
              vx: rnd(-10, 10),
              vy: rnd(0, 40),
              g: 300,
              life: rnd(0.5, 1.1),
              r: rnd(1, 2.6),
              col: o.col || '#b8a080',
              add: false
            });
          }
        },
        draw() {}
      });
    },
    // ripples spreading on water
    ripples(o) {
      let acc = 0;
      const rs = [];
      mk({
        dur: o.dur || 3,
        update(dt, f) {
          acc += dt * (o.rate || 2.5);
          while (acc >= 1) {
            acc--;
            const p = o.follow ? S.actors[o.follow] || o : o;
            rs.push({ x: p.x + rnd(-8, 8), y: p.y + rnd(-4, 4), t: 0 });
          }
          for (const r of rs) r.t += dt;
        },
        draw(c) {
          for (const r of rs) {
            const k = r.t / 1.6;
            if (k > 1) continue;
            c.strokeStyle = rgba(o.col || '#bfe8ff', (1 - k) * 0.6);
            c.lineWidth = 1.5;
            c.beginPath();
            c.ellipse(r.x, r.y, 10 + k * 40, (10 + k * 40) * 0.35, 0, 0, 6.28);
            c.stroke();
          }
        }
      });
    },
    // a glowing crystal lump (fused glass)
    crystal(o) {
      mk({
        dur: o.dur || 3,
        draw(c, k, t) {
          const a = Math.min(1, k * 4) * env(k, 0.01, 0.2);
          const s = (o.s || 16) * (0.4 + 0.6 * ease(Math.min(1, k * 3)));
          const x = o.x,
            y = o.y - s;
          const g = c.createRadialGradient(x, y, 0, x, y, s * 3);
          g.addColorStop(0, rgba(o.col || '#a8c0ff', 0.6 * a));
          g.addColorStop(1, rgba(o.col || '#a8c0ff', 0));
          c.fillStyle = g;
          c.beginPath();
          c.arc(x, y, s * 3, 0, 6.28);
          c.fill();
          c.fillStyle = rgba('#e8f0ff', 0.85 * a);
          c.beginPath();
          c.moveTo(x, y - s * 1.2);
          c.lineTo(x + s * 0.8, y - s * 0.2);
          c.lineTo(x + s * 0.5, y + s * 0.8);
          c.lineTo(x - s * 0.6, y + s * 0.8);
          c.lineTo(x - s * 0.85, y - s * 0.1);
          c.closePath();
          c.fill();
          c.fillStyle = rgba(o.col || '#a8c0ff', 0.7 * a);
          c.font = `${s}px serif`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          if (o.glyph) c.fillText(o.glyph, x, y + 1 + Math.sin(t * 4));
        }
      });
    }
  };

  // a jagged bolt with forks: a list of segments, each a list of points
  function jag(x0, y0, x1, y1, branches) {
    const out = [];
    const main = zig(x0, y0, x1, y1, 10, 0.22);
    out.push({ pts: main, main: true });
    for (let b = 0; b < branches; b++) {
      const i = 2 + Math.floor(Math.random() * (main.length - 4));
      const [bx, by] = main[i];
      const len = Math.hypot(x1 - x0, y1 - y0) * rnd(0.15, 0.3),
        ang = Math.atan2(y1 - y0, x1 - x0) + rnd(-0.9, 0.9);
      out.push({ pts: zig(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len, 5, 0.3) });
    }
    return out;
  }
  function zig(x0, y0, x1, y1, n, j) {
    const pts = [[x0, y0]],
      L = Math.hypot(x1 - x0, y1 - y0),
      nx = -(y1 - y0) / (L || 1),
      ny = (x1 - x0) / (L || 1);
    for (let i = 1; i < n; i++) {
      const u = i / n,
        o = rnd(-1, 1) * L * j * 0.3;
      pts.push([x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o]);
    }
    pts.push([x1, y1]);
    return pts;
  }
  function line(c, pts) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.stroke();
  }

  // ── drawing ──
  function drawActor(c, t, a) {
    if (a.alpha <= 0) return;
    c.save();
    c.globalAlpha = clamp(a.alpha, 0, 1);
    if (a.glow) {
      const r = (a.h || 62) * 0.9;
      const g = c.createRadialGradient(a.x, a.y - (a.h || 62) / 2, 0, a.x, a.y - (a.h || 62) / 2, r);
      g.addColorStop(0, rgba(a.glow, 0.45));
      g.addColorStop(1, rgba(a.glow, 0));
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = g;
      c.fillRect(a.x - r, a.y - (a.h || 62) / 2 - r, r * 2, r * 2);
      c.globalCompositeOperation = a.blend || 'source-over';
    } else if (a.blend) c.globalCompositeOperation = a.blend;
    if (a.draw) a.draw(c, t, a);
    else {
      const im = a.image || img(a.src);
      if (im) {
        const h = a.h || 62,
          w = (h * im.width) / im.height,
          bob = a.float ? Math.sin(t / 500 + (a.phase || 0)) * 4 : 0;
        c.translate(a.x, a.y - bob);
        if ((a.face || 1) < 0) c.scale(-1, 1);
        c.drawImage(im, -w / 2, -h, w, h);
      }
    }
    c.restore();
  }
  function drawOver(c, t, v) {
    const ts = t / 1000;
    for (const a of Object.values(S.actors)) if (a.over) drawActor(c, t, a);
    for (const f of S.fx) {
      if (f.t < 0) continue;
      c.save();
      if (f.add) c.globalCompositeOperation = 'lighter';
      f.draw(c, clamp(f.t / f.dur, 0, 1), f.t, v);
      c.restore();
    }
    for (const p of S.parts) {
      const k = Math.max(0, p.life / p.max);
      c.save();
      c.globalAlpha = Math.min(1, k * 1.5);
      if (p.add) c.globalCompositeOperation = 'lighter';
      if (p.glyph) {
        c.fillStyle = p.col;
        c.shadowColor = p.col;
        c.shadowBlur = 8;
        c.font = `${p.r * 5 + 6}px serif`;
        c.textAlign = 'center';
        c.fillText(p.glyph, p.x, p.y);
      } else {
        c.fillStyle = p.col;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, 6.28);
        c.fill();
      }
      c.restore();
    }
    // the flash
    if (S.flash > 0) {
      c.fillStyle = rgba(S.flashCol, Math.min(1, S.flash));
      c.fillRect(v.x - 2, v.y - 2, v.w + 4, v.h + 4);
    }
    // the bars, the caption and the title, in screen terms
    const z = v.zoom,
      bh = v.h * 0.12 * S.bars;
    if (bh > 0.5) {
      c.fillStyle = '#000';
      c.fillRect(v.x - 2, v.y - 2, v.w + 4, bh + 2);
      c.fillRect(v.x - 2, v.y + v.h - bh, v.w + 4, bh + 4);
    }
    if (S.cap) {
      const c0 = S.cap,
        fs = 16 / z,
        pad = 14 / z;
      c.font = `${fs}px Georgia, serif`;
      c.textAlign = 'center';
      c.textBaseline = 'top';
      const lines = wrap(c, c0.text.slice(0, Math.floor(c0.shown)), v.w * 0.86);
      const full = wrap(c, c0.text, v.w * 0.86).length;
      const boxH = (full + (c0.name ? 1.2 : 0)) * fs * 1.35 + pad * 1.4;
      const y0 = v.y + v.h - Math.max(bh, boxH) + pad * 0.5;
      if (bh < boxH) {
        c.fillStyle = 'rgba(0,0,0,0.6)';
        c.fillRect(v.x, v.y + v.h - boxH, v.w, boxH);
      }
      let y = y0;
      if (c0.name) {
        c.font = `bold ${fs * 0.85}px Georgia, serif`;
        c.fillStyle = '#ffd36a';
        c.fillText(c0.name, v.x + v.w / 2, y);
        y += fs * 1.25;
        c.font = `${fs}px Georgia, serif`;
      }
      c.fillStyle = '#f4ecd8';
      for (const ln of lines) {
        c.fillText(ln, v.x + v.w / 2, y);
        y += fs * 1.35;
      }
    }
    if (S.title) {
      const T0 = S.title,
        k = clamp(T0.t / 0.8, 0, 1) * clamp((T0.left == null ? 9 : T0.left) / 0.6, 0, 1);
      const fs = Math.min(38, (v.w * z) / 14) / z;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `${fs}px "IM Fell English", Georgia, serif`;
      c.shadowColor = '#000';
      c.shadowBlur = 12 / z;
      c.fillStyle = rgba('#ffd36a', k);
      const cy = v.y + v.h * 0.42 - ((1 - k) * 10) / z;
      c.fillText(T0.text, v.x + v.w / 2, cy);
      // a gold rule under it
      const tw = c.measureText(T0.text).width * Math.min(1, T0.t / 1.2);
      c.shadowBlur = 0;
      c.fillStyle = rgba('#ffd36a', k * 0.8);
      c.fillRect(v.x + v.w / 2 - tw / 2, cy + fs * 0.7, tw, 1.5 / z);
      if (T0.sub) {
        c.font = `italic ${fs * 0.45}px Georgia, serif`;
        c.fillStyle = rgba('#f4ecd8', k * 0.9);
        c.fillText(T0.sub, v.x + v.w / 2, cy + fs * 1.25);
      }
    }
    // the end: a gentle fade of everything this scene added
    void ts;
  }
  function wrap(c, text, w) {
    const out = [];
    for (const para of String(text).split('\n')) {
      let ln = '';
      for (const word of para.split(' ')) {
        const tryLn = ln ? ln + ' ' + word : word;
        if (c.measureText(tryLn).width > w && ln) {
          out.push(ln);
          ln = word;
        } else ln = tryLn;
      }
      out.push(ln);
    }
    return out;
  }

  const API = (window.ExploreCutscene = {
    play,
    skip,
    active: () => !!S,
    ECOL,
    GLYPHS,
    speed: 1,
    _state: () =>
      S && { i: S.i, n: S.steps.length, fx: S.fx.length, parts: S.parts.length, cap: S.cap && S.cap.text }
  });
})();
