// Dispel: the Veil Unravelling. Made harder than the others on purpose. The runes are unveiled one at a time
// in shuffled places on a turning inner ring, with no order badges: only when each appears gives the order
// away. Two rings of noise turn round them, and false threads flare in the middle one.

const VEIL_X = MG_BOARD.cw / 2,
  VEIL_Y = MG_BOARD.ch * 0.4,
  VEIL_OUTER = 110, // the rings (radii)
  VEIL_MID = 72,
  VEIL_INNER = 40,
  VEIL_SLOTS = 6; // places on the inner ring
// How long a rune, and a false thread, takes to fade in, hold and fade out (a rune's add up to MG_GLYPH_MS)
const VEIL_RUNE = [300, 1500, 700],
  VEIL_DECOY = [200, 400, 300],
  VEIL_DECOYS = { easy: 2, normal: 3, hard: 5 };

// How visible something shown from `at` is: 0 → 1 → 0 over its fade in, hold and fade out
function veilAlpha(elapsed, at, [fadeIn, hold, fadeOut]) {
  const d = elapsed - at;
  if (d < 0 || d > fadeIn + hold + fadeOut) return 0;
  if (d < fadeIn) return d / fadeIn;
  if (d < fadeIn + hold) return 1;
  return 1 - (d - fadeIn - hold) / fadeOut;
}

// A noise ring stays up for the whole watch but its last `ms`
function veilRingAlpha(elapsed, ms) {
  return Math.max(0, Math.min(1, (MG_WATCH_MS - elapsed) / ms));
}

function veilRing(n, jitter) {
  return Array.from({ length: n }, (_, i) => ({
    ai: Math.floor(_rng() * 12),
    angle: (i / n) * Math.PI * 2 + (_rng() - 0.5) * jitter
  }));
}

// Where angle a on a ring of radius r is
function veilAt(r, a) {
  return { x: VEIL_X + r * Math.cos(a), y: VEIL_Y + r * Math.sin(a) };
}

function drawVeilRing(ring, r, rot, sz, col, alpha) {
  if (alpha <= 0) return;
  mx.save();
  mx.globalAlpha = alpha;
  mx.fillStyle = col;
  mx.font = `bold ${sz}px serif`;
  mx.textAlign = 'center';
  mx.textBaseline = 'middle';
  ring.forEach(g => {
    const p = veilAt(r, g.angle + rot);
    mx.fillText(MG_SYMS[g.ai], p.x, p.y);
  });
  mx.restore();
}

// The faint line between one layer of the veil and the next
function drawVeilEdge(r, alpha) {
  if (alpha <= 0.01) return;
  mx.save();
  mx.globalAlpha = alpha * 0.1;
  mx.strokeStyle = '#c0b8d4';
  mx.lineWidth = 0.8;
  mx.beginPath();
  mx.arc(VEIL_X, VEIL_Y, r, 0, Math.PI * 2);
  mx.stroke();
  mx.restore();
}

function launchDispelPattern(spell, cb) {
  mgGlyphGame(spell, cb, {
    sound: 'dispel',
    title: 'Veil Unravelling',
    watchText: 'Mark the order the white glyphs appear',
    label: '#cc99ee',
    inputLabel: '#cc99ff',
    slotAccent: '#cc99ff',
    canon: [5, 8, 2, 10], // ∞ ⊕ ∇ θ
    keys: {
      dark: '#030208',
      cols: [
        { col: '#1a0030', lit: '#cc88ff' }, // ∞ — violet
        { col: '#2a1800', lit: '#ffcc66' }, // ⊕ — gold
        { col: '#001520', lit: '#66aadd' }, // ∇ — slate blue
        { col: '#001a15', lit: '#66cc99' } // θ — mint
      ],
      hard: { bg: '#1a0a2a', dark: '#0a0415', edge: '#40186888', text: '#9966cc' },
      ghost: { bg: '#0a0810', dark: '#050408', edge: '#161220', text: '#261838' }
    },
    init: g => {
      const outer = veilRing(12, 0.1),
        mid = veilRing(8, 0.15),
        slots = mgShuffle(Array.from({ length: VEIL_SLOTS }, (_, i) => i)),
        angles = g.seq.map((_, i) => (slots[i % VEIL_SLOTS] / VEIL_SLOTS) * Math.PI * 2 - Math.PI / 2);
      // False threads: Dispel's own glyphs in violet, which the greyed-out keyboard can't rule out
      const n = VEIL_DECOYS[diffName],
        span = MG_WATCH_MS - 1300;
      const decoys = Array.from({ length: n }, (_, i) => ({
        ai: g.SPELL_IDX[Math.floor(_rng() * g.SPELL_IDX.length)],
        angle: _rng() * Math.PI * 2,
        at: 200 + ((i + _rng()) * span) / n
      }));
      return { outer, mid, angles, decoys };
    },
    drawBg: g =>
      mgGlowBg(g.cw / 2, g.ch * 0.45, g.cw * 0.85, [
        [0, '#0f0d16'],
        [0.65, '#090810'],
        [1, '#050408']
      ]),
    drawWatch: (g, s, t, elapsed) => {
      const secs = elapsed / 1000,
        midRot = -secs * 0.22,
        outerA = veilRingAlpha(elapsed, 1200),
        midA = veilRingAlpha(elapsed, 800);
      drawVeilEdge(VEIL_OUTER + 14, outerA);
      drawVeilEdge(VEIL_MID + 12, midA);
      drawVeilEdge(VEIL_INNER + 22, 1);
      if (outerA > 0.01) drawVeilRing(s.outer, VEIL_OUTER, secs * 0.12, 18, '#bdb8cc', outerA * 0.32);
      if (midA > 0.01) drawVeilRing(s.mid, VEIL_MID, midRot, 24, '#ccc8dc', midA * 0.42);
      s.decoys.forEach(d => {
        const alpha = veilAlpha(elapsed, d.at, VEIL_DECOY);
        if (alpha <= 0.01) return;
        const look = { ai: d.ai, sz: 30, col: '#c9a8ff', ...veilAt(VEIL_MID, d.angle + midRot) };
        mgNoiseRune(look, alpha * 0.85, { glow: 18, glowCol: '#aa66ff' });
      });
      const heart = mx.createRadialGradient(VEIL_X, VEIL_Y, 0, VEIL_X, VEIL_Y, VEIL_INNER * 1.2);
      heart.addColorStop(0, 'rgba(180,140,220,0.07)');
      heart.addColorStop(1, 'rgba(0,0,0,0)');
      mx.fillStyle = heart;
      mx.fillRect(0, 0, g.cw, g.ch);
      g.seq.forEach((ai, i) => {
        const alpha = veilAlpha(elapsed, g.spawnAt[i], VEIL_RUNE);
        if (alpha <= 0.01) return;
        const p = veilAt(VEIL_INNER, s.angles[i] - secs * 0.15);
        mgSeqRune(ai, p.x, p.y, { alpha, rot: Math.sin(t / 1000 + i) * 0.04, glow: 30 });
      });
    },
    // the outer ring lingers as a ghost
    drawInputBg: (g, s, t) =>
      drawVeilRing(s.outer, VEIL_OUTER, ((t - g.startTime) / 1000) * 0.05, 18, '#bdb8cc', 0.04)
  });
}
