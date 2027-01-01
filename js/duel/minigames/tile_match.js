// Protection: the ward tile match.

// 4 glyphs (indices into ALPHABET) per buff spell — thematic choices
const BUFF_TILE_GLYPHS = {
  shield: [4, 8, 10, 11], // Ω ⊕ θ Φ — arch, binding, crystal, polar axis
  foresight: [5, 7, 6, 1], // ∞ ✸ ☽ Δ — eternity, radiance, crescent, clarity
  flameshield: [0, 4, 7, 8], // ϟ Ω ✸ ⊕ — bolt, arch, burst, solar ward
  frostarmor: [10, 11, 2, 6], // θ Φ ∇ ☽ — crystal, axis, cold descent, frost moon
  stoneskin: [1, 2, 3, 8], // Δ ∇ Ψ ⊕ — stone layers, fork, binding
  airward: [1, 0, 7, 11], // Δ ϟ ✸ Φ — rising, gust, burst, axis
  waterward: [2, 5, 4, 11], // ∇ ∞ Ω Φ — descent, flow, depths, tide
  warpaint: [0, 3, 9, 7] // ϟ Ψ ⊗ ✸ — bolt, trident, X-slash, burst
};

// ── Tile match difficulty ──
// Pairs by ring (inner / middle / outer), odd tiles with no partner (turning one is a mistake), mistakes
// allowed, the face-up look (fixed ms, or base + per tile) and, on hard, two face-down tiles that visibly
// swap places before you start. Easy is the old game; 2-3 pairs on a 5 s look was near certain.
const TILE_MATCH = {
  easy: { pairs: [2, 3, 4], odd: [0, 0, 0], strikes: [4, 4, 4], look: [5000, 0], swaps: 0 },
  normal: { pairs: [3, 4, 5], odd: [1, 1, 1], strikes: [4, 4, 4], look: [1500, 500], swaps: 0 },
  hard: { pairs: [4, 5, 5], odd: [1, 1, 2], strikes: [3, 3, 4], look: [1500, 450], swaps: 0 } // swaps 1 was unplayable (the user's test)
};

// strikes (by ring): the match fails on that many mismatches (3 = two mistakes allowed); Hard outer has
// one more for its second odd tile (the user's 36 tries at 3 fizzled 42%, mostly on mistakes after 0-2 pairs)
const TILE_SWAP_MS = 900, // the swap's slide
  TILE_INPUT_PER_PAIR = 1.5, // seconds to match each pair (at least MG_INPUT_S)
  TILE_INPUT_PER_ODD = 1; // and each odd tile (the user ran out of time on Hard outer's two)

// Partial success: a match that breaks still goes off at the strongest lower ring whose whole set of
// pairs was already matched (Normal outer ring: 4 pairs matched is the middle ring, 3 the inner)
function mgTilePartial(TM, matched) {
  if (mgStandalone) return 0;
  for (let t = TM.tier - 1; t >= 1; t--) if (matched >= TM.ringPairs[t - 1]) return t;
  return 0;
}

// Set the tile match's pacing (MG_WATCH_MS covers the look and the swap, for the casting sounds)
function mgTilePace(spell) {
  mgPace(null);
  const T = TILE_MATCH[diffName] || TILE_MATCH.normal,
    k = mgTierOf(spell) - 1,
    pairs = T.pairs[k],
    odd = T.odd[k],
    look = T.look[0] + T.look[1] * (pairs * 2 + odd);
  MG_WATCH_MS = look + T.swaps * TILE_SWAP_MS;
  MG_INPUT_S = Math.max(5, Math.ceil(2 + pairs * TILE_INPUT_PER_PAIR + odd * TILE_INPUT_PER_ODD));
  return { pairs, odd, look, strikes: T.strikes[k], swaps: T.swaps, tier: k + 1, ringPairs: T.pairs };
}

// The ring's look for each ward (rgb: the accent again; back: a face-down tile)
const TILE_THEMES = {
  shield: {
    title: 'Ward Rune Trial',
    bg1: '#001a33',
    bg2: '#000810',
    accent: '#4af0ff',
    rgb: '74,240,255',
    tile: '#001833',
    back: '0,28,56'
  },
  foresight: {
    title: "Seer's Rune Trial",
    bg1: '#201400',
    bg2: '#0a0600',
    accent: '#ffcc44',
    rgb: '255,204,68',
    tile: '#1a1000',
    back: '38,24,0'
  },
  flameshield: {
    title: 'Pyre Seal Trial',
    bg1: '#2a0a00',
    bg2: '#100200',
    accent: '#ff6622',
    rgb: '255,102,34',
    tile: '#1e0800',
    back: '42,12,0'
  },
  frostarmor: {
    title: 'Permafrost Trial',
    bg1: '#001828',
    bg2: '#000a12',
    accent: '#88ddff',
    rgb: '136,221,255',
    tile: '#001020',
    back: '0,22,38'
  },
  stoneskin: {
    title: 'Stone Rite Trial',
    bg1: '#1a1200',
    bg2: '#080600',
    accent: '#c09050',
    rgb: '192,144,80',
    tile: '#140e00',
    back: '26,18,0'
  },
  warpaint: {
    title: 'Blood Rite Trial',
    bg1: '#200a00',
    bg2: '#0a0300',
    accent: '#dd8822',
    rgb: '221,136,34',
    tile: '#180800',
    back: '32,12,0'
  }
};

// Circular memory-match minigame for protective buff spells (Shield, Foresight).
// 8 tiles (4 glyph pairs) arranged in a ring. 3 strikes before failure.
function launchBuffTileMatch(spell, spellId, who, cb) {
  const TM = mgTilePace(spell);
  castSoundsStart(WARD_THEME_ELEM[spellId] || spell.element);
  let done = false;

  const th = TILE_THEMES[spellId] || TILE_THEMES.shield;

  // One pair per glyph: the spell's own 4 first, then other glyphs; odd tiles are glyphs used nowhere else
  const own = BUFF_TILE_GLYPHS[spellId],
    others = MG_SYMS.map((_, i) => i)
      .filter(i => !own.includes(i))
      .sort(() => _rng() - 0.5);
  const pool = [...own, ...others];
  const glyphIdxs = pool.slice(0, TM.pairs),
    oddIdxs = pool.slice(TM.pairs, TM.pairs + TM.odd);
  const deck = [...glyphIdxs, ...glyphIdxs, ...oddIdxs].sort(() => _rng() - 0.5);
  const TILE_N = deck.length;

  // up to 8 tiles: the old ring; more: a wider ring of smaller tiles
  const R = TILE_N > 8 ? 104 : 90,
    TS = TILE_N > 8 ? Math.min(54, Math.floor((2 * Math.PI * R) / TILE_N) - 8) : 54;
  const cw = 284,
    ch = TILE_N > 8 ? 360 : 334;
  const CX = cw / 2,
    CY = ch * 0.56;

  mgOpen(spell, th.title, cw, ch);

  // Place tiles evenly in a ring, starting at the top
  const tiles = deck.map((gIdx, i) => {
    const angle = (i / TILE_N) * Math.PI * 2 - Math.PI / 2;
    return {
      gIdx,
      i,
      odd: oddIdxs.includes(gIdx),
      angle,
      x: CX + Math.cos(angle) * R,
      y: CY + Math.sin(angle) * R,
      flipped: false,
      matched: false,
      mismatch: false
    };
  });

  let revealed = [];
  let locked = false;
  let strikes = 0;
  launchBuffTileMatch._tiles = tiles; // for tests
  // Hard: two face-down tiles of different glyphs slide across and trade places (swap = {a, b, t0})
  let swap = null;
  function startSwap() {
    const ts = tiles.filter(t => !t.matched);
    for (let n = 0; n < 40; n++) {
      const a = ts[Math.floor(_rng() * ts.length)],
        b = ts[Math.floor(_rng() * ts.length)];
      if (a !== b && a.gIdx !== b.gIdx) {
        swap = { a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y, t0: performance.now() };
        return;
      }
    }
  }
  function swapStep(now) {
    if (!swap) return;
    const u = Math.min(1, (now - swap.t0) / TILE_SWAP_MS),
      e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2,
      lift = Math.sin(u * Math.PI) * 18; // the two pass either side of each other
    swap.a.x = swap.ax + (swap.bx - swap.ax) * e;
    swap.a.y = swap.ay + (swap.by - swap.ay) * e - lift;
    swap.b.x = swap.bx + (swap.ax - swap.bx) * e;
    swap.b.y = swap.by + (swap.ay - swap.by) * e + lift;
  }

  // Face-up study window, then MG_INPUT_S to match every pair
  let previewActive = true;
  tiles.forEach(t => (t.flipped = true));
  setTimeout(() => {
    if (done) return;
    tiles.forEach(t => {
      if (!t.matched) t.flipped = false;
    });
    if (TM.swaps) {
      startSwap();
      setTimeout(beginInput, TILE_SWAP_MS + 80);
    } else beginInput();
  }, TM.look);
  function beginInput() {
    if (done) return;
    if (swap) {
      swapStep(swap.t0 + TILE_SWAP_MS);
      swap = null;
    }
    previewActive = false;
    mgCountdown(() => finish(false, 'timeout'));
  }

  const sparks = Array.from({ length: 20 }, () => ({
    x: _rng() * cw,
    y: _rng() * ch,
    speed: 0.08 + _rng() * 0.25,
    size: 0.5 + _rng() * 1.3,
    phase: _rng() * Math.PI * 2
  }));

  function tileAt(px, py) {
    const hs = TS / 2;
    for (const t of tiles) {
      if (t.matched) continue;
      if (Math.abs(px - t.x) <= hs && Math.abs(py - t.y) <= hs) return t;
    }
    return null;
  }

  function onPointer(e) {
    if (done || locked || previewActive) return;
    e.preventDefault();
    const p = mgPoint(e),
      tile = tileAt(p.x, p.y);
    if (!tile || tile.flipped || tile.matched) return;
    tile.flipped = true;
    mgTapSound(tile.gIdx);
    revealed.push(tile);
    if (revealed.length === 2) {
      locked = true;
      if (revealed[0].gIdx === revealed[1].gIdx) {
        // Matched pair
        setTimeout(() => {
          revealed.forEach(t => (t.matched = true));
          revealed = [];
          locked = false;
          if (tiles.every(t => t.matched || t.odd)) finish(true);
        }, 250);
      } else {
        // Mismatch — mark for red flash, then flip back
        revealed.forEach(t => (t.mismatch = true));
        strikes++;
        setTimeout(() => {
          revealed.forEach(t => {
            t.flipped = false;
            t.mismatch = false;
          });
          revealed = [];
          locked = false;
          if (strikes >= TM.strikes) finish(false, 'strikes');
        }, 550);
      }
    }
  }
  mc.addEventListener('pointerdown', onPointer);

  function finish(ok, reason) {
    if (done) return;
    done = true;
    mgClose(onPointer);
    const perf = strikes === 0;
    const partialTier = ok ? 0 : mgTilePartial(TM, tiles.filter(t => t.matched).length / 2);
    mgEnd(ok, { cw, ch, reason, bannerY: CY, partialTier }, r => cb(r, perf));
  }

  // The ritual circle the tiles sit on, with slow spokes turning at its heart
  function drawRing(ts) {
    const line = (r0, a0, r1, a1) => {
      mx.beginPath();
      mx.moveTo(CX + Math.cos(a0) * r0, CY + Math.sin(a0) * r0);
      mx.lineTo(CX + Math.cos(a1) * r1, CY + Math.sin(a1) * r1);
      mx.stroke();
    };
    mx.save();
    mx.strokeStyle = `rgba(${th.rgb},0.18)`;
    mx.lineWidth = 1.5;
    for (const r of [R + TS * 0.6, R - TS * 0.6]) {
      mx.beginPath();
      mx.arc(CX, CY, r, 0, Math.PI * 2);
      mx.stroke();
    }
    mx.lineWidth = 0.8;
    for (let i = 0; i < TILE_N; i++) {
      const a = (i / TILE_N) * Math.PI * 2;
      line(R - TS * 0.52, a, R + TS * 0.52, a);
    }
    mx.strokeStyle = `rgba(${th.rgb},0.12)`;
    mx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI + ts / 12000;
      line(R - TS * 0.55, a, R - TS * 0.55, a + Math.PI);
    }
    mx.restore();
  }

  function drawSparks(ts) {
    mx.save();
    mx.fillStyle = th.accent;
    mx.shadowColor = th.accent;
    mx.shadowBlur = 4;
    sparks.forEach(s => {
      s.y -= s.speed;
      if (s.y < -4) {
        s.y = ch + 4;
        s.x = _rng() * cw;
      }
      mx.globalAlpha = 0.07 + 0.18 * Math.abs(Math.sin(ts / 900 + s.phase));
      mx.beginPath();
      mx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      mx.fill();
    });
    mx.restore();
  }

  // A dot for each mistake allowed, red once made; then the pairs found, and what to do
  function drawProgress() {
    const gap = 22,
      left = cw / 2 - ((TM.strikes - 1) * gap) / 2;
    mx.lineWidth = 1.5;
    for (let i = 0; i < TM.strikes; i++) {
      mx.beginPath();
      mx.arc(left + i * gap, 18, 7, 0, Math.PI * 2);
      mx.fillStyle = i < strikes ? '#ff3333' : 'rgba(255,255,255,0.08)';
      mx.fill();
      mx.strokeStyle = i < strikes ? '#ff8888' : th.accent;
      mx.stroke();
    }
    const matched = tiles.filter(t => t.matched).length / 2,
      odd = TM.odd ? `  ·  ${TM.odd} odd rune${TM.odd > 1 ? 's' : ''}` : '';
    mx.fillStyle = th.accent;
    mx.font = 'bold 11px Cinzel,serif';
    mx.textAlign = 'center';
    mx.textBaseline = 'top';
    mx.fillText(`Pairs: ${matched} / ${TM.pairs}${odd}`, cw / 2, 34);
    if (!previewActive) return;
    mx.fillStyle = 'rgba(255,255,255,0.55)';
    mx.font = '10px Cinzel,serif';
    mx.fillText(swap ? 'Watch them move…' : 'Memorise the runes…', cw / 2, 52);
  }

  function drawTileGlyph(t) {
    mx.font = `${TS * 0.52}px serif`;
    mx.textAlign = 'center';
    mx.textBaseline = 'middle';
    mx.fillText(MG_SYMS[t.gIdx], t.x, t.y);
  }

  function drawTileFace(t, fill, edge, lineWidth, glow, glowCol) {
    mx.fillStyle = fill;
    mx.shadowColor = glowCol;
    mx.shadowBlur = glow;
    mx.beginPath();
    mx.roundRect(t.x - TS / 2, t.y - TS / 2, TS, TS, 7);
    mx.fill();
    mx.strokeStyle = edge;
    mx.lineWidth = lineWidth;
    mx.stroke();
    mx.shadowBlur = 0;
  }

  // A pair already found lingers as a ghost
  function drawFoundTile(t, ts) {
    mx.globalAlpha = 0.18 + 0.07 * Math.sin(ts / 700 + t.i * 0.9);
    mx.fillStyle = MG_ALPHA_GLOW[t.gIdx];
    mx.shadowColor = MG_ALPHA_GLOW[t.gIdx];
    mx.shadowBlur = 6;
    drawTileGlyph(t);
  }

  function drawOpenTile(t) {
    const edge = t.mismatch ? '#ff4444' : MG_ALPHA_GLOW[t.gIdx];
    drawTileFace(t, th.tile, edge, t.mismatch ? 2.5 : 2, 16, edge);
    mx.fillStyle = t.mismatch ? '#ff9999' : '#ffffff';
    drawTileGlyph(t);
  }

  function drawClosedTile(t, ts) {
    const pulse = 0.35 + 0.12 * Math.sin(ts / 700 + t.i * 0.6),
      r0 = TS * 0.1,
      r1 = TS * 0.22;
    drawTileFace(t, `rgba(${th.back},${pulse + 0.22})`, `rgba(${th.rgb},0.6)`, 1.5, 5, `rgba(${th.rgb},0.3)`);
    mx.strokeStyle = `rgba(${th.rgb},0.22)`; // the wheel on its back
    mx.lineWidth = 0.8;
    for (const r of [r1, r0]) {
      mx.beginPath();
      mx.arc(t.x, t.y, r, 0, Math.PI * 2);
      mx.stroke();
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + ts / 5000;
      mx.beginPath();
      mx.moveTo(t.x + Math.cos(a) * r0, t.y + Math.sin(a) * r0);
      mx.lineTo(t.x + Math.cos(a) * r1, t.y + Math.sin(a) * r1);
      mx.stroke();
    }
  }

  function draw(ts) {
    if (done) return;
    const bg = mx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, cw * 0.72);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(1, th.bg2);
    mx.fillStyle = bg;
    mx.fillRect(0, 0, cw, ch);
    drawRing(ts);
    drawSparks(ts);
    swapStep(performance.now());
    drawProgress();
    tiles.forEach(t => {
      mx.save();
      if (t.matched) drawFoundTile(t, ts);
      else if (t.flipped) drawOpenTile(t);
      else drawClosedTile(t, ts);
      mx.restore();
    });
    mazeRAF = requestAnimationFrame(draw);
  }

  showScreen('puzzle-screen');
  mazeRAF = requestAnimationFrame(draw);
}
