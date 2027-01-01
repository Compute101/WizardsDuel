// Which effect each spell, strike, tick and reaction plays. Keep a spell's look when you change the spell.

// ── Reactions shared by every spell ──
const VFX = {
  wardRaise: (x, col) => vfxPhaseIn(x, wizMidY(x), [col, col, '#ffffff'], 18),
  wardBlock: (x, col = '#4af0ff') => {
    spawnParts(x, wizMidY(x), col, 8);
    spawnParts(x, wizMidY(x), '#ffffff', 4);
  },
  wardShatter: (x, col = '#4af0ff') => {
    spawnParts(x, wizMidY(x), col, 22);
    spawnParts(x, wizMidY(x), '#ffffff', 8);
  },
  // A dispel wearing at a ward: threads spiral off the bubble (no burst — nobody is hurt)
  wardUnravel: (x, col = '#4af0ff') => spawnWardUnravel(x, col, false),
  wardUnravelled: (x, col = '#4af0ff') => spawnWardUnravel(x, col, true),
  absorbed: (x, col) => {
    spawnParts(x, wizMidY(x), '#ffcc44', 18);
    spawnParts(x, wizMidY(x), col, 10);
    spawnParts(x, wizMidY(x), '#ffffff', 6);
  },
  vanished: x => spawnParts(x, wizMidY(x), '#b8a0e8', 12),
  // Infernal Gate swallows a strike: he flickers out through the gate and its fire bursts on the striker
  gateSlip: (who, striker) => {
    const x = seatX(who);
    vfxRing(x, wizFeetY(), ['#ff7733', '#ff3300', '#ffcc66'], 22, { spd: 1.8, lift: -1, sz: 3 });
    anim(who, 'shield', 500);
    if (striker && striker !== who) spawnFireExplosion(seatX(striker), wizMidY(striker), 8);
  },
  dodged: x => {
    spawnParts(x, wizMidY(x), '#9988cc', 22);
    spawnParts(x, wizMidY(x), '#ffffff', 8);
    flash('#9988cc');
  },
  curseWarded: x => spawnParts(x, wizMidY(x), '#ffcc44', 14),
  // Skeletons cut down in front of the ward: bones clatter to the floor
  minionFall: (x, n) =>
    vfxDrift(x, wizMidY(x), ['#e8e0cc', '#bbb3a0', '#9966cc'], Math.min(30, 6 * n), {
      spd: 1.6,
      lift: -0.3,
      dec: 0.02,
      grav: true
    }),
  resisted: x => vfxDrip(x, bH * 0.34, '#665522', 8, { vx: 1.5, vy: 0, vyVar: 2, dec: 0.025 }),
  bewitched: who => {
    const x = seatX(who);
    spawnParts(x, wizMidY(x), '#b86ef4', 20);
    spawnParts(x, wizMidY(x), '#ffffff', 8);
    flash('#b86ef4');
    anim(who, 'hit', 800);
  },
  agony: x => {
    spawnParts(x, wizMidY(x), '#9944cc', 12);
    flash('#330033');
  },
  candle: x =>
    vfxFountain(x, wizMidY(x), ['#ff6622', '#ff9900'], 8, {
      spread: 0.7,
      min: 1.5,
      var: 2.5,
      w: 0.04,
      sz: 2.5,
      dec: 0.02
    }),
  // Dispel: pink burst at the target; stripped buffs float away in a white spray
  dispelHit: x => {
    flash('#ffaaff');
    spawnParts(x, wizMidY(x), '#ffaaff', 20);
  },
  stripped: x =>
    vfxFountain(x, wizMidY(x), ['#ffddee', '#ffffff', '#ffffff', '#ffffff'], 28, {
      spread: 0.55,
      min: 0.7,
      var: 1.8,
      w: 0.08,
      h: 0.05,
      dec: 0.01,
      decVar: 0.009
    }),
  cleanse: x => {
    spawnParts(x, wizMidY(x), '#ffaaff', 30);
    vfxFountain(x, wizMidY(x), ['#ffddee', '#ffffff', '#ffffff', '#ffffff'], 32, {
      spread: 0.55,
      min: 0.6,
      var: 1.8,
      w: 0.08,
      h: 0.05,
      dec: 0.01,
      decVar: 0.009
    });
  },
  arc: (x, col) => spawnParts(x, wizMidY(x), col, 8),
  // Life drained from the target streams across to the caster (spawnSiphon)
  lifesteal: (who, tgt, heal, pal) => spawnSiphon(who, tgt, heal, pal),
  // Retaliation, by the enchantment or ward that hit back
  retaliate: {
    counter: (fromX, toX) => {
      spawnParts(toX, wizMidY(toX), '#4af0ff', 16);
      spawnBeam(fromX, wizMidY(fromX), toX, wizMidY(toX), '#4af0ff');
    },
    flameshield: (fromX, toX) => spawnParts(toX, wizMidY(toX), '#ff6600', 8),
    frostarmor: (fromX, toX) => spawnParts(toX, wizMidY(toX), '#88ddff', 8),
    dragonscales: (fromX, toX) => spawnParts(toX, wizMidY(toX), '#cc6622', 8)
  }
};

// Plain element strikes off the wheel (the original Inferno / Lightning Bolt / Frost Nova /
// Arcane Surge impacts; Dark the ritual circle burn-out, Physical a falling boulder). An empowered hit bursts bigger.
const ELEM_IMPACT_VFX = {
  fire: (c, n, dmg) => {
    spawnFireExplosion(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    flash('#ff6622');
  },
  ice: (c, n, dmg) => {
    spawnIceShatter(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    spawnParts(c.tx, c.ty, '#ddf6ff', Math.round(n * 0.5));
    flash('#88ddff');
  },
  lightning: (c, n, dmg) => {
    spawnLightningImpact(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    flash('#ffee44');
  },
  arcane: (c, n) => {
    spawnParts(c.tx, c.ty, '#4499ff', n);
    spawnParts(c.tx, c.ty, '#ddeeff', 6);
    flash('#4499ff');
  },
  earth: (c, n, dmg) => {
    spawnBoulderImpact(c.tx, c.ty, dmg != null ? dmg : n > 30 ? 30 : 15);
    spawnParts(c.tx, c.ty, '#d0a060', Math.round(n * 0.5));
    flash('#d0a060');
  },
  dark: (c, n) => {
    spawnParts(c.tx, c.ty, '#cc44ff', n);
    flash('#cc44ff');
  }, // the ritual circle (spawnDarkRitual) already burned out
  air: (c, n) => {
    spawnParts(c.tx, c.ty, '#e8fffa', n);
    spawnParts(c.tx, c.ty, '#9fe8dc', Math.round(n * 0.5));
    flash('#c8f4ec');
  },
  water: (c, n) => {
    spawnParts(c.tx, c.ty, '#5aa8ff', n);
    spawnParts(c.tx, c.ty, '#e0f0ff', Math.round(n * 0.5));
    flash('#3a8cff');
  }
};

// Damage-over-time ticks, by the effect that deals them (fallback: by element)
const TICK_VFX = {
  singularity: (x, y) =>
    vfxFountain(x, y, ['#aa66ff', '#6633aa', '#6633aa'], 14, {
      spread: 0.75,
      min: 2,
      var: 3.5,
      sz: 3,
      dec: 0.026,
      decVar: 0.02,
      grav: true
    }),
  plague: (x, y) => vfxDrift(x, y, ['#44bb22'], 8, { w: 0.05, lift: -1, dec: 0.02 }),
  blizzard: (x, y) => vfxDrift(x, y, ['#88ddff'], 10, { spd: 0.6, lift: -1.8, dec: 0.016 }),
  fire: (x, y) =>
    vfxFountain(x, y, ['#ff9900', '#ff4400', '#ff4400'], 14, {
      spread: 0.75,
      min: 2,
      var: 3.5,
      sz: 3,
      dec: 0.026,
      decVar: 0.02,
      grav: true
    }),
  dark: (x, y) =>
    vfxFountain(x, y, ['#88dd44', '#55aa33', '#55aa33'], 14, {
      spread: 0.75,
      min: 2,
      var: 3.5,
      sz: 3,
      dec: 0.026,
      decVar: 0.02,
      grav: true
    }),
  earth: (x, y) =>
    vfxDrift(x, y, ['#22aa66', '#44cc88'], 10, { spd: 1.2, lift: -0.5, sz: 2.5, dec: 0.02, grav: true }),
  regen: (x, y) =>
    vfxFountain(x, y, ['#88ffcc', '#44ee88'], 10, {
      spread: 0.55,
      min: 0.8,
      var: 1.8,
      w: 0.06,
      lift: -0.5,
      sz: 2.5,
      dec: 0.011,
      decVar: 0.01
    }),
  bonetotem: (x, y) =>
    vfxFountain(x, y, ['#55aa33'], 6, {
      spread: 0.6,
      min: 0.7,
      var: 0,
      w: 0.04,
      lift: -0.3,
      sz: 2,
      dec: 0.016
    }),
  dansemacabre: (x, y) => vfxDrift(x, y, ['#66ffaa', '#aa77ff'], 8, { spd: 1.4, lift: -0.8, dec: 0.02 }),
  curseyears: (x, y) => vfxDrip(x, y - bH * 0.06, '#c8b48a', 10, { vx: 0.6, vy: 0.6, vyVar: 1.2, dec: 0.018 })
};

const MINION_VFX = {
  blade: (x, y) => vfxDrift(x, y, ['#aaaadd'], 4, { spd: 1.2, lift: -0.5, dec: 0.022, grav: true }),
  skeleton: (x, y) => vfxDrift(x, y, ['#9966cc'], 6, { spd: 1, lift: -0.5, dec: 0.022, grav: true }),
  simulacrum: (x, y) => spawnParts(x, y, '#b86ef4', 10),
  shark: (x, y) => vfxDrift(x, y, ['#5aa8ff', '#d8ecff'], 6, { spd: 1, lift: -0.5, dec: 0.022, grav: true }),
  guard: (x, y) => spawnParts(x, y, '#d8dde6', 8),
  thornling: (x, y) => spawnParts(x, y, '#a8787a', 8)
};

// Each signature spell's own look, ported from its original effect.
//   self(c): cast on yourself (wards, buffs, instants)  ·  hit(c): lands on the target (strikes, curses)
//   delivery: how a strike travels — 'lunge' (melee) or {volley:n|'blades', gap} (several projectiles)
// c = {who, tgt, cx, tx, y, col (caster colour), healed (Volatile Tonic outcome)}
const SPELL_VFX = {
  // Eldrin
  shield: { self: c => anim(c.who, 'shield', 700) },
  counter: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#4af0ff', '#4af0ff', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  ward: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#ffcc44', '#ffcc44', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  // Malachar
  empower: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col], 12);
      anim(c.who, 'cast', 700);
    }
  },
  bloodpact: {
    self: c => {
      vfxDrip(c.cx, c.cy, '#cc1111', 8);
      vfxFountain(c.cx, c.cy, ['#8844ff'], 10, {
        spread: 0.6,
        min: 1.5,
        var: 2.5,
        w: 0.04,
        sz: 2,
        dec: 0.02
      });
      anim(c.who, 'cast', 700);
    }
  },
  drain: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc1111', 14);
      flash('#cc1111');
      vfxStrikeAnim(c.who, c.tgt);
    }
  }, // the blood stream itself is the lifesteal siphon
  // Sylvara
  heal: {
    self: c => {
      vfxFountain(c.cx, c.cy, ['#88ffcc', '#44ee88'], 14);
      anim(c.who, 'cast', 700);
    }
  },
  rootsong: {
    self: c => {
      vfxRing(c.cx, wizFeetY(), ['#88ffcc', '#ffe9a0'], 18, { spd: 1.4, sz: 3 });
      vfxFountain(c.cx, c.cy, ['#88ffcc', '#ffe9a0', '#44ee88'], 18);
      anim(c.who, 'cast', 900);
    }
  },
  entangle: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#44cc88'], 10, { spd: 0.9, sz: 2 });
      spawnParts(c.tx, c.ty, '#44cc88', 8);
      anim(c.who, 'cast', 800);
    }
  },
  vinewhip: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#44cc88'], 12, { r: 0.07, sz: 2 });
      spawnParts(c.tx, c.ty, '#44cc88', 10);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Aurelia
  foresight: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col, c.col, '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  timedrain: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc88ff', 12);
      spawnParts(c.tx, c.ty, c.col, 6);
      anim(c.who, 'cast', 700);
    }
  },
  haste: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col, '#ffffff'], 16);
      anim(c.who, 'shield', 700);
    }
  }, // Rewind
  // Gnash
  warpaint: {
    self: c => {
      vfxDrip(c.cx, bH * 0.35, '#cc1111', 8, { vx: 1.5, vy: 1, vyVar: 2.5, dec: 0.025 });
      vfxPhaseIn(c.cx, c.cy, [c.col], 12);
      anim(c.who, 'shield', 700);
    }
  },
  charge: {
    delivery: 'lunge',
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 22);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  frenzy: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col], 18);
      vfxDrip(c.cx, bH * 0.35, '#cc1111', 6, { vx: 1.5, vy: 1, vyVar: 2.5, dec: 0.025 });
      anim(c.who, 'cast', 700);
    }
  },
  // Cinder
  fireball: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#ffaa00', '#ff6600'], 18, { spd: 1.4, lift: -0.5, sz: 3 });
      spawnParts(c.tx, c.ty, '#ff6600', 20);
      flash('#ff6600');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  flameshield: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#ffaa00', '#ff6600'], 20, { lift: 0.5 });
      anim(c.who, 'shield', 700);
    }
  },
  candle: {
    hit: c => {
      vfxDrift(c.tx, c.ty, ['#ffaa00', '#ff6600'], 12, { w: 0.05, spd: 0.7, lift: -1.5, dec: 0.018 });
      spawnParts(c.tx, c.ty, '#ff6600', 10);
      anim(c.who, 'cast', 800);
    }
  },
  // Skadi
  icelance: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#88ddff'], 16, { r: 0.05, ry: 0.03 });
      spawnParts(c.tx, c.ty, '#88ddff', 18);
      flash('#88ddff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  frostarmor: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#88ddff', '#88ddff', '#aaeeff', '#ffffff'], 20, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  blizzard: {
    hit: c => {
      for (let i = 0; i < 20; i++) {
        const a = _rng() * Math.PI * 2,
          r = bH * (0.05 + _rng() * 0.08);
        gs.parts.push({
          x: c.tx + Math.cos(a) * r,
          y: c.ty + Math.sin(a) * r * 0.5,
          col: '#88ddff',
          vx: Math.cos(a) * 0.6 + (_rng() - 0.5) * 0.8,
          vy: Math.sin(a) * 0.6 - 1 - _rng() * 2,
          sz: 1.5 + _rng() * 2.5,
          life: 1,
          dec: 0.012,
          noGrav: true
        });
      }
      spawnParts(c.tx, c.ty, '#88ddff', 12);
      spawnParts(c.tx, c.ty, '#aaeeff', 6);
      anim(c.who, 'cast', 800);
    }
  },
  // Zakkit
  galvanize: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#88ffcc', '#aaff44', '#aaff44', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  chainlightning: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#ffffff', '#aaff44'], 14, { r: 0.05, ry: 0.03, spd: 1.5, sz: 2, dec: 0.022 });
      spawnBeam(c.cx, c.cy, c.tx, c.ty, c.col);
      spawnParts(c.tx, c.ty, c.col, 18);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  conductivity: {
    hit: c => {
      vfxDrift(c.tx, c.ty, ['#88ffcc', '#aaff44'], 14, { w: 0.06, lift: -1.2 });
      spawnParts(c.tx, c.ty, c.col, 10);
      anim(c.who, 'cast', 800);
    }
  },
  // Mary
  divineheal: {
    self: c => {
      vfxFountain(c.cx, c.cy, ['#fff8c0', '#ffe090'], 16, { spread: 0.9 });
      flash(c.col);
      anim(c.who, 'cast', 700);
    }
  },
  purge: {
    self: c => {
      spawnParts(c.cx, c.cy, '#fffde0', 18);
      spawnParts(c.cx, c.cy, '#ffffff', 8);
      flash('#fffff0');
      anim(c.who, 'shield', 700);
    }
  },
  radiant: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 16);
      spawnBeam(c.cx, c.cy, c.tx, c.ty, c.col);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Mordant (the three hexes share one look)
  agony: { hit: c => SPELL_VFX._hex(c) },
  silence: { hit: c => SPELL_VFX._hex(c) },
  corruption: { hit: c => SPELL_VFX._hex(c) },
  _hex: c => {
    spawnParts(c.tx, c.ty, c.col, 18);
    spawnParts(c.tx, c.ty, '#110011', 8);
    spawnBeam(c.cx, c.cy, c.tx, c.ty, c.col);
    flash(c.col);
    vfxStrikeAnim(c.who, c.tgt);
  },
  // Ponder
  vanish: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#b8a0e8', '#b8a0e8', '#ffffff'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  manasiphon: {
    self: c => {
      spawnParts(c.tx, c.ty, '#b8a0e8', 14);
      spawnParts(c.cx, c.cy, '#b8a0e8', 8);
      anim(c.who, 'cast', 700);
    }
  },
  blink: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#9988cc', '#9988cc', '#ffffff'], 22);
      anim(c.who, 'shield', 700);
    }
  },
  // Durin
  stoneskin: {
    self: c => {
      // Three waves of rocks fly in and coat the caster
      [0, 220, 440].forEach((delay, wave) =>
        setTimeout(() => {
          if (!battleRunning) return;
          const angle = (wave / 3) * Math.PI * 2 + Math.PI / 6,
            srcDist = bH * 0.22;
          for (let j = 0; j < 4; j++) {
            const a = angle + (j / 4) * Math.PI * 2;
            const srcX = c.cx + Math.cos(a) * srcDist,
              srcY = c.cy + Math.sin(a) * srcDist * 0.55,
              speed = 0.06 + _rng() * 0.04;
            gs.parts.push({
              x: srcX,
              y: srcY,
              col: j % 2 ? '#8b7355' : '#a08060',
              vx: (c.cx - srcX) * speed,
              vy: (c.cy - srcY) * speed,
              sz: 3 + _rng() * 3,
              life: 1,
              dec: 0.028,
              noGrav: true
            });
          }
          vfxPhaseIn(c.cx, c.cy, [c.col], 4, { r: 0.1, ry: 0.13 });
        }, delay)
      );
      anim(c.who, 'shield', 900);
    }
  },
  stonesoul: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#b08040', '#8b6914', '#c8a060', '#ffffff'], 18, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  rockfall: {
    delivery: { volley: 3, gap: 350 },
    pre: c => {
      spawnParts(c.cx, c.cy, c.col, 12);
      anim(c.who, 'cast', 900);
    },
    each: c => {
      vfxRing(c.tx, c.ty, ['#8b6914', '#b08040'], 10, { r: 0.04, ry: 0.03, lift: -0.3, sz: 3, dec: 0.022 });
      spawnParts(c.tx, c.ty, c.col, 10);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt, 600);
    }
  },
  // Weizan
  conjureblade: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#aaaadd', '#aaaadd', '#ffffff'], 18);
      anim(c.who, 'cast', 700);
    }
  },
  bladestorm: {
    delivery: { volley: 'blades', gap: 320, proj: 'physical', col: '#aaaadd' },
    pre: c => {
      spawnParts(c.cx, c.cy, '#aaaadd', 16);
      anim(c.who, 'cast', 900);
    },
    each: c => spawnParts(c.tx, c.ty, c.col, 10),
    hit: c => {
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  ironpatience: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#888899', '#888899', '#ffffff'], 16, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  // Gretch
  plague: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#55aa33', 16);
      spawnParts(c.tx, c.ty, '#aaddaa', 5);
      anim(c.who, 'cast', 800);
    }
  },
  maggotcloud: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#55aa33', 14);
      spawnParts(c.tx, c.ty, '#aaddaa', 5);
      anim(c.who, 'cast', 800);
    }
  },
  bonetotem: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#55aa33', '#55aa33', '#aaddaa'], 18);
      anim(c.who, 'shield', 700);
    }
  },
  // Valdris
  raisedead: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#8844cc', '#8844cc', '#ffffff'], 18);
      anim(c.who, 'cast', 800);
    }
  },
  // siphon: the lifesteal stream's colours (spawnSiphon); without one it's blood red
  necroticdrain: {
    siphon: { cols: ['#b366ff', '#6a1fb0', '#8844cc'], glow: '#9933ff', core: '#ecd6ff' },
    hit: c => {
      spawnParts(c.tx, c.ty, '#8844cc', 16);
      flash('#8844cc');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  soultithe: {
    hit: c => {
      spawnBeam(c.cx, c.cy, c.tx, c.ty, '#aa88ff');
      vfxDrip(c.tx, c.ty, '#aa88ff', 10, { vx: 1, vy: 1, vyVar: 1.5, dec: 0.02 });
    }
  },
  // Daveron
  raisegraveguard: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#8844cc', '#cc2233', '#e8e0cc'], 20);
      anim(c.who, 'cast', 800);
    }
  },
  dansemacabre: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#66ffaa', '#aa77ff', '#ffffff'], 18);
      anim(c.who, 'cast', 800);
    }
  },
  curseyears: {
    hit: c => {
      spawnBeam(c.cx, c.cy, c.tx, c.ty, '#c8b48a');
      vfxDrift(c.tx, c.ty, ['#c8b48a', '#9a9488', '#ddd6c0'], 18, {
        spd: 0.7,
        lift: -0.3,
        dec: 0.012,
        grav: true
      });
      anim(c.who, 'cast', 800);
    }
  },
  reinforce: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#8844cc'], 12);
      anim(c.who, 'cast', 700);
    }
  },
  // Mirel
  simulacrum: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#b86ef4', '#b86ef4', '#ffffff'], 20);
      anim(c.who, 'shield', 800);
    }
  },
  bewitch: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 18);
      spawnParts(c.tx, c.ty, '#ffffff', 6);
      anim(c.who, 'cast', 800);
    }
  },
  feint: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 18);
      flash(c.col);
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Thessaly
  veil: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#7fe8d8', '#bfe9ff', '#f2f7ff'], 16);
      anim(c.who, 'cast', 800);
    }
  },
  control: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#ffcc66', 14);
      spawnParts(c.tx, c.ty, '#ffffff', 5);
      vfxPhaseIn(c.tx, c.ty, ['#ffcc66', '#ddaa22', '#ffffff'], 12);
      anim(c.who, 'cast', 800);
    }
  },
  enthral: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 18);
      spawnParts(c.tx, c.ty, '#ffffff', 6);
      anim(c.who, 'cast', 800);
    }
  },
  arcaneweave: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, [c.col, c.col, '#ffdd88'], 18);
      anim(c.who, 'cast', 700);
    }
  },
  spellbind: {
    hit: c => {
      spawnParts(c.tx, c.ty, c.col, 16);
      spawnParts(c.tx, c.ty, '#ffdd88', 5);
      anim(c.who, 'cast', 800);
    }
  },
  // Korvath
  dragonscales: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#cc6622', '#cc6622', '#dd8844', '#ffcc88'], 20, { lift: 0 });
      anim(c.who, 'shield', 700);
    }
  },
  wyrmfirebreath: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#ff6622', 18);
      spawnParts(c.tx, c.ty, '#ffaa44', 8);
      flash('#ff6622');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  ancientwrath: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#ff4400', 24);
      spawnParts(c.tx, c.ty, '#ffaa00', 10);
      flash('#ff4400');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Fizzwick
  causticbomb: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#88dd44', 18);
      spawnParts(c.tx, c.ty, '#55aa33', 8);
      flash('#88dd44');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  volatiletonic: {
    self: c => {
      if (c.healed) vfxFountain(c.cx, c.cy, ['#88ffcc', '#44ee88'], 14);
      else {
        spawnParts(c.cx, c.cy, '#88dd44', 10);
        spawnParts(c.cx, c.cy, '#55aa33', 6);
      }
      anim(c.who, 'cast', 700);
    }
  },
  unstableconcoction: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc66ff', 22);
      spawnParts(c.tx, c.ty, '#88dd44', 8);
      flash('#cc66ff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Nyxara
  singularity: {
    hit: c => {
      vfxRing(c.tx, c.ty, ['#6633aa'], 16, { dec: 0.018 });
      spawnParts(c.tx, c.ty, '#aa66ff', 10);
      spawnParts(c.tx, c.ty, '#330055', 6);
      anim(c.who, 'cast', 800);
    }
  },
  gravitywell: {
    hit: c => {
      spawnParts(c.tx, c.ty, '#aa66ff', 22);
      spawnParts(c.tx, c.ty, '#6633aa', 8);
      flash('#6633aa');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  eventhorizon: {
    hit: c => {
      spawnParts(c.cx, c.cy, '#6633aa', 12);
      spawnParts(c.tx, c.ty, '#aa66ff', 22);
      spawnParts(c.tx, c.ty, '#6633aa', 8);
      flash('#6633aa');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Frederick: Doom Bolt is a purple fireball with a small blast; Blue Fire a big blue one with a far bigger blast
  doombolt: {
    delivery: { fireball: 'doom' },
    hit: c => {
      spawnFireExplosion(c.tx, c.ty, c.dmg || 12, 'doom', 1.1);
      flash('#9933ff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  bloodinwater: {
    delivery: { volley: 1, proj: 'shark', col: '#5fe0ff' },
    hit: c => {
      spawnParts(c.tx, c.ty, '#cc1122', 16);
      spawnParts(c.tx, c.ty, '#5aa8ff', 10);
      flash('#3a8cff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  fathom: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#5fe0ff', '#3a8cff', '#ffffff'], 18);
    }
  },
  undertow: {
    hit: c => {
      vfxRing(c.tx, wizFeetY(), ['#1d5fb8', '#5aa8ff', '#d8ecff'], 18, { spd: 1.2, lift: -0.6, sz: 3 });
    }
  },
  bluefire: {
    delivery: { fireball: 'blue' },
    hit: c => {
      spawnFireExplosion(c.tx, c.ty, c.dmg || 24, 'blue', 1.7);
      vfxRing(c.tx, c.ty, ['#aee6ff', '#3399ff', '#ffffff'], 26, { spd: 2.2, sz: 3 });
      quake(bH * 0.012, 450);
      flash('#3399ff');
      vfxStrikeAnim(c.who, c.tgt);
    }
  },
  // Infernal Gate: a burning gate opens at his feet and he sinks through it (the gate aura, infernalGate in drawWiz, stays while it lasts)
  infernalgate: {
    self: c => {
      vfxPhaseIn(c.cx, c.cy, ['#ff7733', '#cc2200', '#ffcc66'], 22);
      vfxRing(c.cx, wizFeetY(), ['#ff7733', '#ff3300'], 18, { spd: 1.2, lift: -0.8, sz: 2.5 });
      anim(c.who, 'shield', 700);
    }
  }
};

function vfxCtx(who, tgt, extra) {
  return Object.assign(
    {
      who,
      tgt,
      cx: seatX(who),
      tx: seatX(tgt || who),
      y: wizMidY(who),
      cy: wizMidY(who),
      ty: wizMidY(tgt || who),
      col: seatCfg(who).col
    },
    extra
  );
}

SPELL_VFX.bedrock = SPELL_VFX.stoneskin; // Bedrock keeps Stonehide's look: rocks fly in and coat him
