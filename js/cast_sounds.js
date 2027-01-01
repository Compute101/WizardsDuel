// ── CASTING SOUNDS ─────────────────────────────────────────
// A soundscape for each element while its casting minigame is up: the battle music fades down
// (js/duel/core/battle_music.js, battleMusicLevel) and this plays instead. Fire crackles and roars, Ice twinkles,
// Lightning hums and zaps under far-off thunder, Air gusts, Water washes and bubbles, Earth rumbles
// and knocks, Dark drones and whispers, Arcane shimmers with chimes, Dispel unravels in falling glass.
// Everything is synthesised live with Web Audio (no sound files): each element is a bed (looped
// noise or tones through filters) plus spawners, events fired at random (`rate` a second) or at
// intervals (`every` [min, max] seconds), scheduled a little ahead of the clock (AHEAD). `trim` levels
// the elements to about -26 dBFS RMS each (earth and dark a little under, as low sounds carry less).
// It plays full while you watch the glyphs and drops to INPUT_LEVEL when you enter them.
// CastSounds.start(element, watchSecs) / stop(); CastSounds._render(element, secs) renders one
// offline (an AudioBuffer) so its loudness can be checked (tools/qa/cast_sounds.js).
const CastSounds = (() => {
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  const VOL = 0.42,
    INPUT_LEVEL = 0.55,
    FADE_IN = 0.6,
    FADE_OUT = 0.7,
    AHEAD = 0.35,
    TICK_MS = 100,
    DIP = 0.35;
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let live = null,
    cur = null;

  // shared per audio context: the output and a looping white noise
  function rig(ctx) {
    const out = ctx.createGain(),
      lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -10;
    lim.knee.value = 4;
    lim.ratio.value = 12;
    lim.attack.value = 0.003;
    lim.release.value = 0.2;
    out.connect(lim);
    lim.connect(ctx.destination);
    const n = ctx.sampleRate * 2,
      noise = ctx.createBuffer(1, n, ctx.sampleRate),
      d = noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return { ctx, out, noise, imp: impulse(ctx, 2.8) };
  }
  // a reverb tail: stereo noise dying away
  function impulse(ctx, secs) {
    const n = Math.floor(ctx.sampleRate * secs),
      b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
    }
    return b;
  }

  // ── building blocks ──
  function route(S, node, wet = 0.3, pan = 0) {
    let n = node;
    if (pan && S.ctx.createStereoPanner) {
      const p = S.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      n.connect(p);
      n = p;
    }
    n.connect(S.bus);
    if (wet > 0) {
      const w = S.ctx.createGain();
      w.gain.value = wet;
      n.connect(w);
      w.connect(S.send);
    }
  }
  function noiseSrc(S, t, dur) {
    const s = S.ctx.createBufferSource();
    s.buffer = S.rig.noise;
    s.loop = true;
    s.start(t, Math.random() * 1.9);
    if (dur != null) s.stop(t + dur + 0.05);
    else S.held.push(s);
    return s;
  }
  function filt(S, type, f, q = 1) {
    const b = S.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    return b;
  }
  function env(S, t, a, peak, hold, rel) {
    const g = S.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.setValueAtTime(Math.max(0.0002, peak), t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
    return g;
  }
  // a filtered noise burst; f2 sweeps the filter over its length
  function burst(S, t, o) {
    const a = o.a || 0.002,
      s = noiseSrc(S, t, a + o.dur),
      bq = filt(S, o.type || 'bandpass', o.f || 2000, o.q || 1);
    if (o.f2) bq.frequency.exponentialRampToValueAtTime(o.f2, t + a + o.dur);
    const g = env(S, t, a, o.vol, o.hold || 0, o.dur);
    s.connect(bq);
    bq.connect(g);
    route(S, g, o.wet == null ? 0.2 : o.wet, o.pan || 0);
  }
  // an oscillator note; f2 glides the pitch over `glide` (or its length)
  function tone(S, t, o) {
    const a = o.a || 0.005,
      os = S.ctx.createOscillator();
    os.type = o.type || 'sine';
    os.frequency.setValueAtTime(o.f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + (o.glide || o.dur));
    const g = env(S, t, a, o.vol, 0, o.dur);
    os.connect(g);
    route(S, g, o.wet == null ? 0.4 : o.wet, o.pan || 0);
    os.start(t);
    os.stop(t + a + o.dur + 0.05);
  }
  // a bell: the note with two inharmonic partials
  function bell(S, t, f, vol, dur, o = {}) {
    tone(S, t, Object.assign({}, o, { f, dur, vol }));
    tone(S, t, Object.assign({}, o, { f: f * 2.76, dur: dur * 0.4, vol: vol * 0.3 }));
    tone(S, t, Object.assign({}, o, { f: f * 5.4, dur: dur * 0.15, vol: vol * 0.12 }));
  }
  // a held bed: source → filters → gain, kept until the session stops; returns the gain
  function bed(S, src, filters, vol, wet = 0.15, pan = 0) {
    let n = src;
    filters.forEach(f => {
      n.connect(f);
      n = f;
    });
    const g = S.ctx.createGain();
    g.gain.value = vol;
    n.connect(g);
    route(S, g, wet, pan);
    return g;
  }
  function osc(S, type, f) {
    const o = S.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.start(S.t0);
    S.held.push(o);
    return o;
  }
  // a slow wobble on a parameter
  function lfo(S, rate, depth, param) {
    const o = osc(S, 'sine', rate),
      g = S.ctx.createGain();
    g.gain.value = depth;
    o.connect(g);
    g.connect(param);
  }

  // ── the elements ──
  const ICE_NOTES = [1318.5, 1480, 1661.2, 1975.5, 2217.5, 2637, 2960, 3322.4];
  const ARCANE_NOTES = [1174.7, 1318.5, 1396.9, 1568, 1760, 1975.5, 2349.3, 2637];
  const EL = {
    fire: {
      trim: 3.6,
      bed(S) {
        S.roar = bed(S, noiseSrc(S, S.t0), [filt(S, 'lowpass', 380, 0.5)], 0.16, 0.1);
        bed(S, noiseSrc(S, S.t0), [filt(S, 'bandpass', 1400, 0.6)], 0.025, 0.1);
      },
      spawn: [
        // the flames flicker
        { every: [0.12, 0.3], fn: (S, t) => S.roar.gain.setTargetAtTime(R(0.09, 0.22), t, 0.08) },
        // crackles
        {
          rate: 16,
          fn: (S, t) =>
            burst(S, t, {
              dur: R(0.003, 0.014),
              vol: 0.04 + 0.3 * Math.random() ** 3,
              type: 'highpass',
              f: R(1800, 5000),
              q: 0.7,
              wet: 0.15,
              pan: R(-0.6, 0.6)
            })
        },
        // a log snaps
        {
          rate: 1.1,
          fn: (S, t) => {
            const n = 3 + Math.floor(R(0, 4)),
              p = R(-0.5, 0.5);
            for (let i = 0; i < n; i++)
              burst(S, t + i * R(0.015, 0.05), {
                dur: R(0.008, 0.03),
                vol: R(0.15, 0.4),
                f: R(700, 2200),
                q: 1.2,
                pan: p
              });
          }
        },
        // a flare roars up
        {
          rate: 0.25,
          fn: (S, t) =>
            burst(S, t, { a: 0.4, dur: 1.2, vol: 0.12, f: 300, f2: 900, q: 0.8, wet: 0.3, pan: R(-0.4, 0.4) })
        }
      ]
    },
    ice: {
      trim: 3.5,
      bed(S) {
        S.breath = filt(S, 'bandpass', 3200, 2);
        bed(S, noiseSrc(S, S.t0), [S.breath], 0.022, 0.5);
        [1318.5, 1975.5].forEach((f, i) => {
          const g = bed(S, osc(S, 'sine', f), [], 0.005, 0.7, i ? 0.4 : -0.4);
          lfo(S, R(0.15, 0.3), 0.004, g.gain);
        });
      },
      spawn: [
        { every: [0.8, 1.6], fn: (S, t) => S.breath.frequency.setTargetAtTime(R(2500, 4200), t, 0.6) },
        // twinkles
        {
          rate: 3.2,
          fn: (S, t) =>
            bell(S, t, pick(ICE_NOTES), R(0.03, 0.08), R(0.8, 1.8), { wet: 0.6, pan: R(-0.8, 0.8) })
        },
        // a shimmer runs up
        {
          rate: 0.3,
          fn: (S, t) => {
            const k = Math.floor(R(0, 3)),
              p = R(-0.6, 0.6);
            for (let i = 0; i < 5; i++)
              bell(S, t + i * 0.06, ICE_NOTES[k + i], 0.04, 1.2, { wet: 0.7, pan: p + i * 0.08 });
          }
        },
        // the ice creaks
        {
          rate: 0.1,
          fn: (S, t) => burst(S, t, { a: 0.05, dur: 0.3, vol: 0.06, f: 900, f2: 600, q: 8, wet: 0.4 })
        }
      ]
    },
    lightning: {
      trim: 3.5,
      bed(S) {
        S.hum = bed(S, osc(S, 'sawtooth', 50), [filt(S, 'lowpass', 220, 0.7)], 0.035, 0.1);
        bed(S, osc(S, 'square', 100.5), [filt(S, 'lowpass', 300, 0.7)], 0.012, 0.1);
        bed(S, noiseSrc(S, S.t0), [filt(S, 'highpass', 6000, 0.7)], 0.008, 0.2);
      },
      first: [[0.8, (S, t) => EL.lightning.thunder(S, t)]],
      thunder(S, t) {
        burst(S, t, { dur: 0.25, vol: 0.18, type: 'lowpass', f: 1500, q: 0.7, wet: 0.3 });
        burst(S, t + 0.05, {
          a: 0.15,
          dur: R(2, 3.5),
          vol: 0.35,
          type: 'lowpass',
          f: 140,
          f2: 60,
          q: 0.7,
          wet: 0.4,
          pan: R(-0.3, 0.3)
        });
      },
      spawn: [
        // the hum flickers
        { every: [0.05, 0.2], fn: (S, t) => S.hum.gain.setValueAtTime(R(0.015, 0.05), t) },
        // zaps
        {
          rate: 1.4,
          fn: (S, t) => {
            const p = R(-0.7, 0.7);
            burst(S, t, {
              dur: R(0.06, 0.18),
              vol: R(0.08, 0.2),
              f: R(5000, 8000),
              f2: R(900, 1800),
              q: 3,
              wet: 0.25,
              pan: p
            });
            tone(S, t, { type: 'sawtooth', f: R(90, 160), dur: 0.1, vol: 0.04, wet: 0.1, pan: p });
          }
        },
        // sparks
        {
          rate: 7,
          fn: (S, t) =>
            burst(S, t, {
              dur: 0.003,
              vol: R(0.02, 0.12),
              type: 'highpass',
              f: 4000,
              wet: 0.1,
              pan: R(-0.8, 0.8)
            })
        },
        // far-off thunder
        { rate: 0.1, fn: (S, t) => EL.lightning.thunder(S, t) }
      ]
    },
    air: {
      trim: 14,
      bed(S) {
        S.w1 = filt(S, 'bandpass', 600, 3);
        S.g1 = bed(S, noiseSrc(S, S.t0), [S.w1], 0.08, 0.2, -0.3);
        S.w2 = filt(S, 'bandpass', 1400, 6);
        bed(S, noiseSrc(S, S.t0), [S.w2], 0.03, 0.3, 0.3);
      },
      spawn: [
        // the wind wanders
        {
          every: [0.6, 1.4],
          fn: (S, t) => {
            S.w1.frequency.setTargetAtTime(R(350, 1100), t, 0.8);
            S.g1.gain.setTargetAtTime(R(0.04, 0.14), t, 0.8);
            S.w2.frequency.setTargetAtTime(R(900, 2200), t, 1.2);
          }
        },
        // gusts
        {
          rate: 0.3,
          fn: (S, t) =>
            burst(S, t, {
              a: 0.6,
              dur: 1.6,
              vol: 0.16,
              f: 300,
              f2: 1600,
              q: 1.5,
              wet: 0.3,
              pan: R(-0.7, 0.7)
            })
        },
        // leaves rustle
        {
          rate: 1.5,
          fn: (S, t) => {
            const p = R(-0.8, 0.8);
            for (let i = 0; i < 6; i++)
              burst(S, t + i * R(0.02, 0.06), {
                dur: R(0.01, 0.03),
                vol: R(0.01, 0.04),
                type: 'highpass',
                f: R(3000, 6000),
                wet: 0.2,
                pan: p
              });
          }
        }
      ]
    },
    water: {
      trim: 7,
      bed(S) {
        bed(S, noiseSrc(S, S.t0), [filt(S, 'lowpass', 350, 0.7)], 0.05, 0.2);
      },
      first: [[0.1, (S, t) => EL.water.wave(S, t)]],
      // a wave rolls in and washes back
      wave(S, t) {
        const s = noiseSrc(S, t, 4.4),
          f = filt(S, 'lowpass', 300, 0.6),
          g = S.ctx.createGain();
        f.frequency.setValueAtTime(300, t);
        f.frequency.exponentialRampToValueAtTime(1500, t + 1.6);
        f.frequency.exponentialRampToValueAtTime(400, t + 4.2);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 1.6);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4.3);
        s.connect(f);
        f.connect(g);
        route(S, g, 0.3, R(-0.4, 0.4));
      },
      spawn: [
        { every: [3.2, 5], fn: (S, t) => EL.water.wave(S, t) },
        // bubbles and drips
        {
          rate: 2.2,
          fn: (S, t) => {
            const f = R(400, 1100),
              d = R(0.04, 0.09);
            tone(S, t, {
              f,
              f2: f * R(1.6, 2.4),
              glide: d,
              dur: d + R(0.02, 0.05),
              vol: R(0.04, 0.1),
              wet: 0.35,
              pan: R(-0.8, 0.8)
            });
          }
        }
      ]
    },
    earth: {
      trim: 2,
      bed(S) {
        S.rum = bed(S, noiseSrc(S, S.t0), [filt(S, 'lowpass', 80, 0.8)], 0.22, 0.1);
        bed(S, osc(S, 'sine', 38), [], 0.04, 0);
      },
      spawn: [
        { every: [1, 2], fn: (S, t) => S.rum.gain.setTargetAtTime(R(0.14, 0.3), t, 0.6) },
        // stone knocks
        {
          rate: 0.6,
          fn: (S, t) => {
            const p = R(-0.5, 0.5);
            tone(S, t, {
              f: R(70, 110),
              f2: 40,
              glide: 0.25,
              dur: 0.35,
              vol: R(0.2, 0.35),
              wet: 0.25,
              pan: p
            });
            burst(S, t, { dur: 0.03, vol: 0.1, type: 'lowpass', f: 900, wet: 0.2, pan: p });
          }
        },
        // pebbles trickle
        {
          rate: 0.35,
          fn: (S, t) => {
            const n = 5 + Math.floor(R(0, 6)),
              p = R(-0.7, 0.7);
            let at = t;
            for (let i = 0; i < n; i++) {
              burst(S, at, {
                dur: 0.006,
                vol: 0.08 * (1 - i / n) + 0.01,
                f: R(2500, 4000),
                q: 2,
                wet: 0.3,
                pan: p
              });
              at += R(0.03, 0.09);
            }
          }
        },
        // rock grinds
        {
          rate: 0.15,
          fn: (S, t) => burst(S, t, { a: 0.5, dur: 1.2, vol: 0.07, f: 180, f2: 260, q: 4, wet: 0.2 })
        }
      ]
    },
    dark: {
      trim: 1.5,
      bed(S) {
        const lp = filt(S, 'lowpass', 500, 0.7);
        S.drone = S.ctx.createGain();
        S.drone.gain.value = 0.8;
        [
          ['sine', 55, 0.05],
          ['sine', 55.7, 0.04],
          ['sine', 82.4, 0.025],
          ['triangle', 110, 0.012]
        ].forEach(([type, f, v]) => {
          const g = S.ctx.createGain();
          g.gain.value = v;
          osc(S, type, f).connect(g);
          g.connect(lp);
        });
        lp.connect(S.drone);
        route(S, S.drone, 0.3);
        bed(S, noiseSrc(S, S.t0), [filt(S, 'lowpass', 200, 0.7)], 0.03, 0.2);
      },
      first: [[1.5, (S, t) => bell(S, t, R(90, 104), 0.07, 4, { wet: 0.6 })]],
      spawn: [
        { every: [1.5, 2.5], fn: (S, t) => S.drone.gain.setTargetAtTime(R(0.6, 1.1), t, 0.8) },
        // whispers
        {
          rate: 0.5,
          fn: (S, t) => {
            const f = R(1800, 2800),
              p = R(-0.9, 0.9);
            [f, f * 1.5].forEach(ff =>
              burst(S, t, { a: 0.35, dur: 0.7, vol: 0.05, f: ff, f2: ff * 0.85, q: 8, wet: 0.6, pan: p })
            );
          }
        },
        // a low bell tolls
        { rate: 0.07, fn: (S, t) => bell(S, t, R(90, 104), 0.07, 4, { wet: 0.6 }) }
      ]
    },
    arcane: {
      trim: 4,
      bed(S) {
        [587.3, 698.5, 880, 1318.5].forEach((f, i) => {
          const g = bed(S, osc(S, 'sine', f * R(0.998, 1.002)), [], 0.012, 0.6, (i - 1.5) * 0.4);
          lfo(S, R(0.2, 0.5), 0.008, g.gain);
        });
      },
      spawn: [
        // chimes run up
        {
          rate: 0.45,
          fn: (S, t) => {
            const k = Math.floor(R(0, 4)),
              p = R(-0.6, 0.2);
            for (let i = 0; i < 4; i++)
              tone(S, t + i * 0.09, {
                type: 'triangle',
                f: ARCANE_NOTES[k + i],
                dur: 1.2,
                vol: 0.05,
                wet: 0.6,
                pan: p + i * 0.15
              });
          }
        },
        // sparkles
        {
          rate: 3,
          fn: (S, t) => tone(S, t, { f: R(3000, 6000), dur: 0.12, vol: 0.015, wet: 0.7, pan: R(-0.9, 0.9) })
        }
      ]
    },
    dispel: {
      trim: 6.5,
      bed(S) {
        [880, 1318.5].forEach((f, i) => {
          const o = osc(S, 'sine', f);
          lfo(S, 5, 4, o.frequency);
          bed(S, o, [], 0.008, 0.6, i ? 0.3 : -0.3);
        });
        bed(S, noiseSrc(S, S.t0), [filt(S, 'highpass', 6000, 0.7)], 0.01, 0.3);
      },
      spawn: [
        // threads of glass unravel downward
        {
          rate: 0.6,
          fn: (S, t) => {
            const f = R(1800, 2600),
              f2 = R(300, 500),
              d = R(0.8, 1.4),
              p = R(-0.7, 0.7);
            [1, 1.01].forEach(m =>
              tone(S, t, { f: f * m, f2: f2 * m, glide: d, dur: d, vol: 0.04, wet: 0.6, pan: p })
            );
          }
        },
        // a swell drawn in backwards
        {
          rate: 0.25,
          fn: (S, t) =>
            burst(S, t, { a: 1.0, dur: 0.08, vol: 0.08, f: 2200, q: 2, wet: 0.5, pan: R(-0.5, 0.5) })
        }
      ]
    }
  };

  // ── sessions ──
  function session(r, el) {
    const ctx = r.ctx,
      def = EL[el] || EL.arcane;
    const S = { rig: r, ctx, def, held: [], nx: [], t0: ctx.currentTime + 0.05, vol: VOL * (def.trim || 1) };
    S.level = ctx.createGain();
    S.dipG = ctx.createGain();
    S.level.connect(S.dipG);
    S.dipG.connect(r.out);
    S.bus = ctx.createGain();
    S.bus.connect(S.level);
    S.send = ctx.createConvolver();
    S.send.buffer = r.imp;
    S.send.connect(S.level);
    def.bed(S);
    (def.first || []).forEach(([dt, fn]) => fn(S, S.t0 + dt));
    S.t = S.t0;
    return S;
  }
  const gap = sp => (sp.every ? R(sp.every[0], sp.every[1]) : -Math.log(1 - Math.random()) / sp.rate);
  function schedule(S, t1) {
    S.def.spawn.forEach((sp, i) => {
      let t = S.nx[i] == null ? S.t + gap(sp) : S.nx[i];
      while (t < t1) {
        sp.fn(S, t);
        t += gap(sp);
      }
      S.nx[i] = t;
    });
    S.t = t1;
  }

  function start(el, watchSecs) {
    if (!AC) return;
    stop();
    try {
      if (!live) live = rig(new AC());
      const ctx = live.ctx;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const S = session(live, el),
        now = ctx.currentTime;
      S.level.gain.setValueAtTime(0.0001, now);
      S.level.gain.exponentialRampToValueAtTime(S.vol, now + FADE_IN);
      if (watchSecs) S.level.gain.setTargetAtTime(S.vol * INPUT_LEVEL, now + watchSecs, 0.4);
      const pump = () => {
        try {
          schedule(S, ctx.currentTime + AHEAD);
        } catch (e) {}
      };
      pump();
      S.timer = setInterval(pump, TICK_MS);
      S.el = el;
      cur = S;
    } catch (e) {
      cur = null;
    }
  }
  function stop() {
    if (!cur) return;
    const S = cur;
    cur = null;
    clearInterval(S.timer);
    try {
      const t = S.ctx.currentTime;
      S.level.gain.cancelScheduledValues(t);
      S.level.gain.setValueAtTime(Math.max(0.0001, S.level.gain.value), t);
      S.level.gain.exponentialRampToValueAtTime(0.0001, t + FADE_OUT);
    } catch (e) {}
    setTimeout(
      () => {
        S.held.forEach(n => {
          try {
            n.stop();
          } catch (e) {}
        });
        try {
          S.level.disconnect();
        } catch (e) {}
      },
      (FADE_OUT + 0.3) * 1000
    );
  }
  // render an element offline (for checking its loudness)
  function _render(el, secs = 8) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new OAC(2, Math.ceil(secs * 44100), 44100),
      S = session(rig(ctx), el);
    S.level.gain.value = S.vol;
    schedule(S, secs);
    return ctx.startRendering();
  }
  // dip under a glyph's own sound (mgHear in js/duel/minigames/glyph_sounds.js) so its chime or name is heard clearly
  function dip(secs = 1) {
    if (!cur) return;
    try {
      const g = cur.dipG.gain,
        t = cur.ctx.currentTime;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(DIP, t, 0.03);
      g.setTargetAtTime(1, t + secs, 0.25);
    } catch (e) {}
  }
  return {
    start,
    stop,
    dip,
    playing: () => (cur ? cur.el : null),
    elements: Object.keys(EL),
    _render
  };
})();
if (typeof window !== 'undefined') window.CastSounds = CastSounds;
