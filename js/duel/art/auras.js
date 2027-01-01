// The auras a wizard's buffs and curses draw round them, one function each. To give a new status a look, set
// its field in wizVisuals (art/wizard.js), write its function here and add it to AURAS.

// What each needs: {state, x, y (feet), wy (the body's middle), sz, t (ms), col, fCounter (fading in)}.
// They're drawn in this order, each over the last, in drawWiz's upright oval.
const AURAS = [
  [st => st.timeDrain > 0, drawAuraTimeDrain],
  [st => st.counter, drawAuraCounter],
  [st => st.empowered, drawAuraEmpowered],
  [st => st.regen, drawAuraRegen],
  [st => st.frozen > 0, drawAuraFrozen],
  [st => st.candle > 0, drawAuraCandle],
  [st => st.blizzard > 0, drawAuraBlizzard],
  [st => st.burn > 0, drawAuraBurn],
  [st => st.poison > 0, drawAuraPoison],
  [st => st.voidCollapse > 0, drawAuraVoidCollapse],
  [st => st.resist > 0, drawAuraResist],
  [st => st.flameShield > 0, drawAuraFlameShield],
  [st => st.frostArmor > 0, drawAuraFrostArmor],
  [st => st.dragonScales > 0, drawAuraDragonScales],
  [st => st.charge > 0, drawAuraCharge],
  [st => st.conductivity > 0, drawAuraConductivity],
  [st => st.agony > 0, drawAuraAgony],
  [st => st.yearsCurse > 0, drawAuraYearsCurse],
  [st => st.danse > 0, drawAuraDanse],
  [st => st.silence > 0, drawAuraSilence],
  [st => st.corruption > 0, drawAuraCorruption],
  [st => st.veil > 0, drawAuraVeil],
  [st => st.invisible > 0, drawAuraInvisible],
  [st => st.stoneskin > 0 && st.stoneskinHp > 0 && !st.wardElem, drawAuraStoneskin],
  [st => st.stonesoul > 0, drawAuraStonesoul],
  [st => st.infernalGate > 0, drawAuraInfernalMantle],
  [st => st.blink > 0, drawAuraBlink],
  [st => st.plague > 0, drawAuraPlague],
  [st => st.maggotCloud > 0, drawAuraMaggotCloud],
  [st => st.enthralled > 0, drawAuraEnthralled],
  [st => st.controlled > 0, drawAuraControlled],
  [st => st.arcaneWeave > 0, drawAuraArcaneWeave],
  [st => st.spellbound, drawAuraSpellbound],
  [st => st.dread, drawAuraDread],
  [st => st.bewitched, drawAuraBewitched],
  [st => st.blades > 0, drawAuraBlades]
];
function drawAuras(a) {
  if (!a.state) return;
  for (const [on, draw] of AURAS) if (on(a.state)) draw(a);
}

// Foresight: three golden eyes circling, in a faint halo
function drawForesight({ x, y, sz, t, fSight }) {
  bx.globalAlpha = fSight;
  const cy = y - sz * 0.5;
  for (let i = 0; i < 3; i++) {
    const a = t / 900 + (i / 3) * Math.PI * 2;
    const ox = Math.cos(a) * sz * 0.85,
      oy = Math.sin(a) * sz * 0.45;
    const pulse = 0.55 + 0.35 * Math.sin(t / 400 + i * 2.1);
    bx.beginPath();
    bx.arc(x + ox, cy + oy, sz * 0.09, 0, Math.PI * 2);
    bx.fillStyle = `rgba(255,204,68,${pulse})`;
    bx.fill();
    bx.strokeStyle = `rgba(255,240,160,${pulse * 0.8})`;
    bx.lineWidth = 1;
    bx.stroke();
  }
  const halo = 0.07 + 0.04 * Math.sin(t / 350);
  bx.beginPath();
  bx.arc(x, cy, sz * 0.8, 0, Math.PI * 2);
  bx.strokeStyle = `rgba(255,204,68,${halo * 5})`;
  bx.lineWidth = 2;
  bx.stroke();
  bx.globalAlpha = 1;
}

// Time Drain: rings spreading outward
function drawAuraTimeDrain({ x, wy, sz, t }) {
  const period = 1400;
  for (let off = 0; off < 2; off++) {
    const phase = ((t + (off * period) / 2) % period) / period;
    const r = sz * (0.35 + phase * 0.75);
    const alpha = (1 - phase) * (off === 0 ? 0.55 : 0.35);
    bx.beginPath();
    bx.arc(x, wy, r, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(200,120,255,${alpha})`;
    bx.lineWidth = 1.5;
    bx.stroke();
  }
}

// Counter: a gold ring of charge
function drawAuraCounter({ x, wy, sz, t, fCounter }) {
  const rot = -spinAngle(t, 420);
  for (let i = 0; i < 4; i++) {
    const a = rot + (i / 4) * Math.PI * 2,
      alpha = (0.65 + 0.3 * Math.sin(t / 220 + i)) * fCounter;
    bx.beginPath();
    bx.arc(x, wy, sz * 0.82, a, a + Math.PI * 0.38);
    bx.strokeStyle = `rgba(255,215,0,${alpha})`;
    bx.lineWidth = 3;
    bx.shadowColor = '#ffd700';
    bx.shadowBlur = 10;
    bx.stroke();
  }
  bx.shadowBlur = 0;
}

// Empowered: the next strike glows
function drawAuraEmpowered({ x, wy, sz, t, col }) {
  const pulse = 0.12 + 0.08 * Math.sin(t / 150);
  bx.beginPath();
  bx.arc(x, wy, sz * 0.82, 0, Math.PI * 2);
  bx.strokeStyle = `rgba(${hexToRgb(col)},${pulse * 3.5})`;
  bx.lineWidth = 2.5;
  bx.shadowColor = col;
  bx.shadowBlur = 10;
  bx.stroke();
  bx.shadowBlur = 0;
  for (let i = 0; i < 4; i++) {
    const a = t / 350 + (i / 4) * Math.PI * 2;
    bx.globalAlpha = 0.65 + 0.35 * Math.sin(t / 200 + i);
    bx.fillStyle = col;
    bx.shadowColor = col;
    bx.shadowBlur = 8;
    bx.beginPath();
    bx.arc(x + Math.cos(a) * sz * 0.72, wy + Math.sin(a) * sz * 0.4, sz * 0.038, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Regen: green motes of life
function drawAuraRegen({ x, y, wy, sz, t }) {
  bx.globalAlpha = 0.07 + 0.04 * Math.sin(t / 700);
  bx.fillStyle = '#44cc88';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.7, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  for (let i = 0; i < 3; i++) {
    const phase = (t / 1100 + i * 0.333) % 1;
    const px = x + Math.sin(t / 500 + i * 2.3) * sz * 0.22,
      py = y - sz * 0.1 - phase * sz * 0.85;
    const alpha = phase < 0.7 ? Math.min(1, phase * 2) * 0.7 : (1 - phase) * 2.3 * 0.7;
    if (alpha <= 0) continue;
    bx.globalAlpha = alpha;
    bx.fillStyle = '#44ee88';
    bx.shadowColor = '#44cc88';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.arc(px, py, sz * 0.025, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Frozen
function drawAuraFrozen({ x, y, wy, sz, t }) {
  bx.globalAlpha = 0.18 + 0.07 * Math.sin(t / 350);
  bx.fillStyle = '#88ddff';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.65, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  bx.save();
  bx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * Math.PI * 2,
      alpha = 0.5 + 0.2 * Math.sin(t / 500 + i);
    bx.strokeStyle = `rgba(180,240,255,${alpha})`;
    bx.lineWidth = 1.5;
    bx.beginPath();
    bx.moveTo(Math.cos(a) * sz * 0.12, Math.sin(a) * sz * 0.08);
    bx.lineTo(Math.cos(a) * sz * 0.38, Math.sin(a) * sz * 0.25);
    bx.stroke();
  }
  bx.restore();
  bx.strokeStyle = `rgba(136,221,255,${0.55 + 0.2 * Math.sin(t / 400)})`;
  bx.lineWidth = 1.5;
  bx.beginPath();
  bx.ellipse(x, y, sz * 0.35, sz * 0.08, 0, 0, Math.PI * 2);
  bx.stroke();
}

// The candle
function drawAuraCandle({ x, wy, sz, t }) {
  bx.globalAlpha = 0.07 + 0.04 * Math.sin(t / 250);
  bx.fillStyle = '#ff6600';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.65, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  const fx = x + sz * 0.18,
    fy = wy - sz * 0.58,
    flicker = Math.sin(t / 110 + 1.5) * sz * 0.04;
  bx.globalAlpha = 0.7 + 0.3 * Math.sin(t / 90);
  bx.fillStyle = '#ffaa00';
  bx.shadowColor = '#ff6600';
  bx.shadowBlur = 6;
  bx.beginPath();
  bx.moveTo(fx, fy + sz * 0.12);
  bx.quadraticCurveTo(fx - sz * 0.06 + flicker, fy + sz * 0.04, fx, fy - sz * 0.08);
  bx.quadraticCurveTo(fx + sz * 0.06 + flicker, fy + sz * 0.04, fx, fy + sz * 0.12);
  bx.fill();
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Blizzard
function drawAuraBlizzard({ x, wy, sz, t }) {
  for (let i = 0; i < 6; i++) {
    const a = t / 700 + (i / 6) * Math.PI * 2,
      r = sz * (0.62 + 0.1 * Math.sin(t / 400 + i));
    bx.globalAlpha = 0.5 + 0.25 * Math.sin(t / 350 + i * 1.3);
    bx.fillStyle = '#88ddff';
    bx.shadowColor = '#aaeeff';
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.5, sz * 0.03, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Burning
function drawAuraBurn({ x, y, wy, sz, t }) {
  bx.globalAlpha = 0.1 + 0.06 * Math.sin(t / 180);
  bx.fillStyle = '#ff4400';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.6, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const phase = (t / 700 + i * 0.25) % 1;
    const ex = x + Math.sin(t / 300 + i * 1.6) * sz * 0.28,
      ey = y - phase * sz * 0.9;
    const alpha = phase < 0.6 ? phase * 1.4 : Math.max(0, (1 - phase) * 3.5);
    bx.globalAlpha = alpha * 0.85;
    bx.fillStyle = i % 2 ? '#ff9900' : '#ff4422';
    bx.shadowColor = '#ff4400';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(ex, ey, sz * 0.028, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Poisoned
function drawAuraPoison({ x, y, wy, sz, t }) {
  bx.globalAlpha = 0.1 + 0.06 * Math.sin(t / 180);
  bx.fillStyle = '#55aa33';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.6, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const phase = (t / 700 + i * 0.25) % 1;
    const ex = x + Math.sin(t / 300 + i * 1.6) * sz * 0.28,
      ey = y - phase * sz * 0.9;
    const alpha = phase < 0.6 ? phase * 1.4 : Math.max(0, (1 - phase) * 3.5);
    bx.globalAlpha = alpha * 0.85;
    bx.fillStyle = i % 2 ? '#88dd44' : '#55aa33';
    bx.shadowColor = '#55aa33';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(ex, ey, sz * 0.028, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Singularity: a rift closing in
function drawAuraVoidCollapse({ x, wy, sz, t }) {
  bx.save();
  bx.translate(x, wy);
  for (let i = 0; i < 5; i++) {
    const phase = (t / 900 + i * 0.2) % 1;
    const r = sz * 0.85 * (1 - phase);
    const a = t / 250 + i * ((Math.PI * 2) / 5);
    const px = Math.cos(a) * r,
      py = Math.sin(a) * r * 0.5;
    bx.globalAlpha = phase * 0.9;
    bx.fillStyle = i % 2 ? '#aa66ff' : '#6633aa';
    bx.shadowColor = '#aa66ff';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.arc(px, py, sz * 0.03, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 0.12 + 0.05 * Math.sin(t / 220);
  bx.fillStyle = '#330055';
  bx.beginPath();
  bx.arc(0, 0, sz * 0.18, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.restore();
}

// Resisting: a hide that takes the edge off a hit
function drawAuraResist({ x, y, wy, sz, t }) {
  bx.save();
  bx.translate(x, wy);
  bx.globalAlpha = 0.45 + 0.1 * Math.sin(t / 350);
  bx.strokeStyle = '#cc3300';
  bx.lineWidth = 2.5;
  bx.shadowColor = '#ff4400';
  bx.shadowBlur = 5;
  for (let i = 0; i < 3; i++) {
    const ox = (i - 1) * sz * 0.22;
    bx.beginPath();
    bx.moveTo(ox - sz * 0.1, -sz * 0.4);
    bx.lineTo(ox + sz * 0.1, sz * 0.15);
    bx.stroke();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
  bx.restore();
  bx.strokeStyle = `rgba(180,100,40,${0.4 + 0.15 * Math.sin(t / 300)})`;
  bx.lineWidth = 1.5;
  bx.beginPath();
  bx.ellipse(x, y, sz * 0.38, sz * 0.09, 0, 0, Math.PI * 2);
  bx.stroke();
}

// Fire Shield
function drawAuraFlameShield({ x, wy, sz, t }) {
  for (let i = 0; i < 5; i++) {
    const a = t / 550 + (i / 5) * Math.PI * 2,
      r = sz * (0.68 + 0.06 * Math.sin(t / 280 + i));
    bx.globalAlpha = 0.55 + 0.25 * Math.sin(t / 260 + i * 1.4);
    bx.fillStyle = i % 2 ? '#ff6600' : '#ffaa00';
    bx.shadowColor = '#ff4400';
    bx.shadowBlur = 5;
    bx.beginPath();
    bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.5, sz * 0.042, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Frost Armor
function drawAuraFrostArmor({ x, wy, sz, t }) {
  bx.save();
  bx.translate(x, wy);
  bx.rotate(-t / 2400);
  bx.globalAlpha = 0.55 + 0.15 * Math.sin(t / 280);
  bx.strokeStyle = '#88ddff';
  bx.lineWidth = 1.8;
  bx.shadowColor = '#88ddff';
  bx.shadowBlur = 7;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    bx.beginPath();
    bx.moveTo(Math.cos(a) * sz * 0.52, Math.sin(a) * sz * 0.3);
    bx.lineTo(Math.cos(a) * sz * 0.74, Math.sin(a) * sz * 0.43);
    bx.stroke();
  }
  bx.beginPath();
  bx.arc(0, 0, sz * 0.74, 0, Math.PI * 2);
  bx.strokeStyle = `rgba(136,221,255,${0.35 + 0.1 * Math.sin(t / 240)})`;
  bx.stroke();
  bx.shadowBlur = 0;
  bx.globalAlpha = 1;
  bx.restore();
}

// Dragon Scales
function drawAuraDragonScales({ x, wy, sz, t, col }) {
  bx.save();
  bx.translate(x, wy);
  bx.globalAlpha = 0.5 + 0.15 * Math.sin(t / 300);
  bx.strokeStyle = '#cc6622';
  bx.fillStyle = 'rgba(204,102,34,0.18)';
  bx.lineWidth = 1.5;
  bx.shadowColor = '#ff8844';
  bx.shadowBlur = 6;
  for (let row = -1; row <= 1; row++) {
    for (let col = -2; col <= 2; col++) {
      const sx = col * sz * 0.18,
        sy = row * sz * 0.2 + sz * 0.05;
      const r = Math.sqrt(sx * sx + sy * 1.6 * (sy * 1.6));
      if (r > sz * 0.78) continue;
      bx.beginPath();
      bx.arc(sx, sy, sz * 0.1, 0.15 * Math.PI, 0.85 * Math.PI);
      bx.fill();
      bx.stroke();
    }
  }
  bx.shadowBlur = 0;
  bx.globalAlpha = 1;
  bx.restore();
}

// Charged
function drawAuraCharge({ state, x, wy, sz, t }) {
  const n = state.charge;
  for (let i = 0; i < n; i++) {
    const a = t / 700 + (i / n) * Math.PI * 2,
      r = sz * (0.78 + 0.06 * Math.sin(t / 300 + i));
    bx.globalAlpha = 0.55 + 0.3 * Math.sin(t / 220 + i * 1.3);
    bx.fillStyle = i % 2 ? '#aaff44' : '#88ffcc';
    bx.shadowColor = '#aaff44';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.5, sz * 0.025, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Conductivity: the next Lightning bites harder
function drawAuraConductivity({ x, y, wy, sz, t }) {
  bx.globalAlpha = 0.08 + 0.05 * Math.sin(t / 200);
  bx.fillStyle = '#aaff44';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.7, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  bx.strokeStyle = `rgba(170,255,68,${0.35 + 0.15 * Math.sin(t / 180)})`;
  bx.lineWidth = 1.5;
  bx.beginPath();
  bx.ellipse(x, y, sz * 0.38, sz * 0.09, 0, 0, Math.PI * 2);
  bx.stroke();
}

// Agony
function drawAuraAgony({ x, wy, sz, t }) {
  // Dark red pulsing rings radiating outward
  const aPulse = (t % 900) / 900;
  bx.strokeStyle = `rgba(160,20,80,${0.6 * (1 - aPulse)})`;
  bx.lineWidth = 2;
  bx.beginPath();
  bx.arc(x, wy, sz * (0.55 + aPulse * 0.45), 0, Math.PI * 2);
  bx.stroke();
  bx.strokeStyle = `rgba(100,0,40,${0.35 + 0.2 * Math.sin(t / 280)})`;
  bx.lineWidth = 1.5;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.62, 0, Math.PI * 2);
  bx.stroke();
}

// Curse of the Years
function drawAuraYearsCurse({ x, wy, sz, t }) {
  // Curse of the Years: grains of grey sand trickle down around the cursed wizard, like an hourglass emptying
  for (let i = 0; i < 9; i++) {
    const ph = (t / 1700 + i / 9) % 1,
      side = i % 2 ? 1 : -1,
      sway = Math.sin(t / 500 + i * 2.1) * sz * 0.03;
    const gx = x + side * sz * (0.18 + (0.13 * ((i * 37) % 5)) / 4) + sway,
      gy = wy - sz * 0.45 + ph * sz * 0.95;
    bx.globalAlpha = 0.65 * Math.sin(ph * Math.PI);
    bx.fillStyle = i % 3 ? '#c8b48a' : '#9a9488';
    bx.fillRect(gx, gy, sz * 0.022, sz * 0.022);
  }
  bx.globalAlpha = 1;
}

// Danse Macabre
function drawAuraDanse({ x, y, sz, t }) {
  // Danse Macabre: ghostly green-violet wisps dance in a ring at the necromancer's feet
  for (let i = 0; i < 6; i++) {
    const a = spinAngle(t, 700) + (i / 6) * Math.PI * 2,
      hop = Math.abs(Math.sin(t / 240 + i * 1.3));
    bx.globalAlpha = 0.45 + 0.3 * hop;
    bx.fillStyle = i % 2 ? '#66ffaa' : '#aa77ff';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.arc(
      x + Math.cos(a) * sz * 0.42,
      y - sz * 0.04 + Math.sin(a) * sz * 0.08 - hop * sz * 0.08,
      sz * 0.03,
      0,
      Math.PI * 2
    );
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Silenced
function drawAuraSilence({ x, wy, sz, t }) {
  // Grey bars across the wizard (silenced)
  bx.globalAlpha = 0.18 + 0.08 * Math.sin(t / 400);
  bx.fillStyle = '#444444';
  for (let i = 0; i < 3; i++) {
    bx.fillRect(x - sz * 0.4, wy - sz * 0.3 + i * sz * 0.28, sz * 0.8, sz * 0.07);
  }
  bx.globalAlpha = 1;
  bx.strokeStyle = `rgba(80,80,80,${0.4 + 0.15 * Math.sin(t / 320)})`;
  bx.lineWidth = 1;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.72, 0, Math.PI * 2);
  bx.stroke();
}

// Corruption
function drawAuraCorruption({ x, wy, sz, t }) {
  // Dark purple swirl beneath the wizard
  bx.globalAlpha = 0.12 + 0.06 * Math.sin(t / 350);
  bx.fillStyle = '#550077';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.68, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const a = t / 600 + (i / 4) * Math.PI * 2;
    bx.globalAlpha = 0.4 + 0.2 * Math.sin(t / 300 + i * 1.6);
    bx.fillStyle = i % 2 ? '#9944cc' : '#330044';
    bx.shadowColor = '#9944cc';
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(x + Math.cos(a) * sz * 0.55, wy + Math.sin(a) * sz * 0.3, sz * 0.025, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Siren's Veil (Thessaly): a sea-green and pearl shimmer of glints drifting round her, so the eye slides off
function drawAuraVeil({ x, wy, sz, t }) {
  bx.save();
  for (let i = 0; i < 7; i++) {
    const a = spinAngle(t, 5200) + (i / 7) * Math.PI * 2,
      r = sz * (0.5 + 0.12 * Math.sin(t / 600 + i * 1.7)),
      gx = x + Math.cos(a) * r,
      gy = wy + Math.sin(a) * r * 0.55 - sz * 0.1 + Math.sin(t / 450 + i) * sz * 0.08,
      tw = 0.45 + 0.45 * Math.sin(t / 220 + i * 2.3);
    bx.globalAlpha = tw;
    bx.fillStyle = i % 2 ? '#f2f7ff' : '#7fe8d8';
    bx.shadowColor = bx.fillStyle;
    bx.shadowBlur = 8;
    bx.beginPath();
    bx.arc(gx, gy, 1.6 + tw * 1.6, 0, Math.PI * 2);
    bx.fill();
  }
  bx.restore();
}

// Vanished
function drawAuraInvisible({ x, wy, sz, t }) {
  const gv = 0.18 + 0.12 * Math.sin(t / 280);
  bx.beginPath();
  bx.arc(x, wy, sz * 0.78, 0, Math.PI * 2);
  bx.strokeStyle = `rgba(180,160,232,${gv * 3})`;
  bx.lineWidth = 1.5;
  bx.shadowColor = '#b8a0e8';
  bx.shadowBlur = 8;
  bx.stroke();
  bx.shadowBlur = 0;
  for (let i = 0; i < 3; i++) {
    const a = t / 700 + (i / 3) * Math.PI * 2;
    const ox = Math.cos(a) * sz * 0.5,
      oy = Math.sin(a) * sz * 0.28;
    bx.globalAlpha = 0.3 + 0.2 * Math.sin(t / 350 + i * 2.1);
    bx.fillStyle = '#b8a0e8';
    bx.beginPath();
    bx.arc(x + ox, wy + oy, sz * 0.045, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
}

// Stone ward
function drawAuraStoneskin({ x, wy, sz, t }) {
  // Three chunky rock chunks (only without ward orbiters, which draw a boulder per 10 HP instead) orbiting in an ellipse
  const rockCols = [
    ['#8b7355', '#6b5335'],
    ['#a08060', '#7a6040'],
    ['#7a6244', '#5a4a2c']
  ];
  const rockVerts = [
    [1.0, 0.62, 0.88, 0.7, 0.82],
    [0.78, 1.0, 0.65, 0.85, 0.72],
    [0.9, 0.68, 1.0, 0.74, 0.8]
  ];
  for (let i = 0; i < 3; i++) {
    const angle = t / 1400 + (i / 3) * Math.PI * 2;
    const orbitR = sz * 0.82;
    const rx = x + Math.cos(angle) * orbitR;
    const ry = wy + Math.sin(angle) * orbitR * 0.48;
    const rockSz = sz * (0.058 + 0.008 * i);
    bx.save();
    bx.translate(rx, ry);
    bx.rotate(spinAngle(t, 900) + i * 1.4);
    bx.globalAlpha = 0.82 + 0.15 * Math.sin(t / 500 + i * 1.3);
    bx.fillStyle = rockCols[i][0];
    bx.shadowColor = rockCols[i][1];
    bx.shadowBlur = 5;
    bx.beginPath();
    const verts = rockVerts[i];
    for (let j = 0; j < 5; j++) {
      const a = (j / 5) * Math.PI * 2;
      const r = rockSz * verts[j];
      if (j === 0) bx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else bx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    bx.closePath();
    bx.fill();
    bx.shadowBlur = 0;
    bx.restore();
  }
  bx.globalAlpha = 1;
}

// Stonesoul
function drawAuraStonesoul({ x, wy, sz, t }) {
  bx.globalAlpha = 0.07 + 0.04 * Math.sin(t / 600);
  bx.fillStyle = '#b08040';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.72, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  bx.strokeStyle = `rgba(176,128,64,${0.28 + 0.1 * Math.sin(t / 700)})`;
  bx.lineWidth = 2;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.72, 0, Math.PI * 2);
  bx.stroke();
}

// Infernal Mantle: a ring burning at the feet
function drawAuraInfernalMantle({ x, y, sz, t }) {
  // Infernal Mantle (out of the Infernal Gate): a burning ring of fire at his feet, flames licking up from its rim
  const rx = sz * 0.78,
    ry = sz * 0.15,
    gy = y + sz * 0.15; // pre-squash numbers: this lands it on the floor under his feet
  bx.save();
  const g = bx.createRadialGradient(x, gy, 0, x, gy, rx);
  g.addColorStop(0, 'rgba(20,0,0,.85)');
  g.addColorStop(0.7, 'rgba(90,10,0,.6)');
  g.addColorStop(1, 'rgba(255,80,0,0)');
  bx.fillStyle = g;
  bx.beginPath();
  bx.ellipse(x, gy, rx, ry, 0, 0, Math.PI * 2);
  bx.fill();
  bx.strokeStyle = `rgba(255,${120 + Math.round(60 * Math.sin(t / 120))},40,.9)`;
  bx.lineWidth = 2.5;
  bx.shadowColor = '#ff5500';
  bx.shadowBlur = 14;
  bx.beginPath();
  bx.ellipse(x, gy, rx, ry, 0, 0, Math.PI * 2);
  bx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = spinAngle(t, 2600) + (i / 10) * Math.PI * 2,
      fx = x + Math.cos(a) * rx,
      fy = gy + Math.sin(a) * ry;
    const h = sz * (0.07 + 0.05 * (0.5 + 0.5 * Math.sin(t / 90 + i * 1.7)));
    bx.globalAlpha = 0.55 + 0.35 * Math.sin(t / 110 + i);
    bx.fillStyle = i % 2 ? '#ffaa33' : '#ff4411';
    bx.beginPath();
    bx.moveTo(fx - sz * 0.02, fy);
    bx.quadraticCurveTo(fx, fy - h * 1.3, fx + sz * 0.02, fy);
    bx.fill();
  }
  bx.restore();
}

// Blink
function drawAuraBlink({ x, y, sz, t }) {
  const wy2 = y - sz * 0.5;
  for (let off = 0; off < 2; off++) {
    const phase = ((t + off * 700) % 1400) / 1400;
    const r = sz * (0.55 + phase * 0.35);
    const alpha = (1 - phase) * 0.5;
    bx.beginPath();
    bx.arc(x, wy2, r, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(180,140,255,${alpha})`;
    bx.lineWidth = 1.5;
    bx.stroke();
  }
  const gv = 0.06 + 0.04 * Math.sin(t / 250);
  bx.beginPath();
  bx.arc(x, y - sz * 0.5, sz * 0.72, 0, Math.PI * 2);
  bx.strokeStyle = `rgba(200,160,255,${gv * 4})`;
  bx.lineWidth = 2;
  bx.shadowColor = '#cc99ff';
  bx.shadowBlur = 8;
  bx.stroke();
  bx.shadowBlur = 0;
}

// Plague: green toxic aura
function drawAuraPlague({ x, y, wy, sz, t }) {
  bx.globalAlpha = 0.09 + 0.05 * Math.sin(t / 280);
  bx.fillStyle = '#33bb22';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.7, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    const phase = (t / 900 + i * 0.25) % 1;
    const px = x + Math.sin(t / 400 + i * 1.7) * sz * 0.2,
      py = y - phase * sz * 0.85;
    const alpha = phase < 0.6 ? phase * 1.2 : Math.max(0, (1 - phase) * 3) * 0.7;
    bx.globalAlpha = alpha;
    bx.fillStyle = '#44dd22';
    bx.shadowColor = '#33bb22';
    bx.shadowBlur = 4;
    bx.beginPath();
    bx.arc(px, py, sz * 0.022, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Maggot Cloud: buzzing dark dots
function drawAuraMaggotCloud({ x, wy, sz, t }) {
  for (let i = 0; i < 6; i++) {
    const a = (t / 400 + (i / 6) * Math.PI * 2) % (Math.PI * 2);
    const r = sz * (0.65 + 0.08 * Math.sin(t / 220 + i * 1.3));
    bx.globalAlpha = 0.5 + 0.25 * Math.sin(t / 180 + i);
    bx.fillStyle = '#334400';
    bx.shadowColor = '#667700';
    bx.shadowBlur = 3;
    bx.beginPath();
    bx.arc(x + Math.cos(a) * r, wy + Math.sin(a) * r * 0.45, sz * 0.018, 0, Math.PI * 2);
    bx.fill();
  }
  bx.globalAlpha = 1;
  bx.shadowBlur = 0;
}

// Enthralled: purple swirl rings
function drawAuraEnthralled({ x, wy, sz, t }) {
  for (let off = 0; off < 2; off++) {
    const phase = (t / 800 + off * 0.5) % 1;
    const r = sz * (0.55 + phase * 0.35);
    bx.beginPath();
    bx.arc(x, wy, r, 0, Math.PI * 2);
    bx.strokeStyle = `rgba(180,80,255,${(1 - phase) * 0.5})`;
    bx.lineWidth = 2;
    bx.stroke();
  }
  const rot = spinAngle(t, 500);
  bx.strokeStyle = `rgba(180,80,255,${0.35 + 0.15 * Math.sin(t / 280)})`;
  bx.lineWidth = 1.5;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.72, rot, rot + Math.PI * 0.7);
  bx.stroke();
  bx.beginPath();
  bx.arc(x, wy, sz * 0.72, rot + Math.PI, rot + Math.PI * 1.7);
  bx.stroke();
}

// Controlled (Thessaly's Control): a gold puppeteer's cross-bar over the head, its strings down to the
// shoulders and hands, swaying
function drawAuraControlled({ x, wy, sz, t }) {
  const sway = Math.sin(t / 420) * sz * 0.06,
    top = wy - sz * 1.45,
    bw = sz * 0.42;
  bx.save();
  bx.strokeStyle = `rgba(255,214,110,${0.7 + 0.2 * Math.sin(t / 300)})`;
  bx.shadowColor = '#ffcc66';
  bx.shadowBlur = 6;
  bx.lineWidth = 2.5;
  bx.beginPath();
  bx.moveTo(x - bw + sway, top);
  bx.lineTo(x + bw + sway, top);
  bx.moveTo(x + sway, top - sz * 0.12);
  bx.lineTo(x + sway, top + sz * 0.12);
  bx.stroke();
  bx.lineWidth = 1;
  bx.globalAlpha = 0.75;
  const ends = [
    [-bw, -0.32, -0.05],
    [bw, 0.32, -0.05],
    [-bw * 0.6, -0.42, 0.35],
    [bw * 0.6, 0.42, 0.35]
  ];
  bx.beginPath();
  for (const [sx, ex, ey] of ends) {
    bx.moveTo(x + sx + sway, top);
    bx.lineTo(x + ex * sz + sway * 0.3, wy + ey * sz);
  }
  bx.stroke();
  bx.restore();
}

// Arcane Weave: one Arcane rune (Ω ∞ Ψ θ) orbits per empowered strike left, joined by a faint
// woven thread; each charge used drops a rune. Runes passing behind the wizard dim and shrink.
function drawAuraArcaneWeave({ state, x, wy, sz, t }) {
  const n = Math.min(state.arcaneWeave, 4),
    runes = ['Ω', '∞', 'Ψ', 'θ'];
  const rx = sz * 0.78,
    ry = sz * 0.2,
    cy = wy + sz * 0.12;
  bx.save();
  bx.strokeStyle = `rgba(210,160,255,${0.35 + 0.1 * Math.sin(t / 400)})`;
  bx.lineWidth = 1.5;
  bx.setLineDash([sz * 0.04, sz * 0.05]);
  bx.lineDashOffset = -t / 40;
  bx.beginPath();
  bx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
  bx.stroke();
  bx.setLineDash([]);
  bx.textAlign = 'center';
  bx.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const a = t / 1100 + (i / n) * Math.PI * 2,
      depth = (Math.sin(a) + 1) / 2; // 0 = behind, 1 = in front
    const gx = x + Math.cos(a) * rx,
      gy = cy + Math.sin(a) * ry;
    bx.globalAlpha = (0.5 + 0.5 * depth) * (0.85 + 0.15 * Math.sin(t / 260 + i * 1.7));
    bx.font = `bold ${Math.round(sz * (0.15 + 0.07 * depth))}px serif`;
    bx.shadowColor = '#bb66ff';
    bx.shadowBlur = 14;
    bx.fillStyle = '#ffe9a8';
    bx.fillText(runes[i], gx, gy);
  }
  bx.restore();
}

// Spellbound: pulsing purple chain on this wizard (they have the debuff)
function drawAuraSpellbound({ x, wy, sz, t }) {
  bx.strokeStyle = `rgba(140,40,200,${0.45 + 0.2 * Math.sin(t / 350)})`;
  bx.lineWidth = 2;
  bx.shadowColor = '#8822cc';
  bx.shadowBlur = 8;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.76, 0, Math.PI * 2);
  bx.stroke();
  bx.shadowBlur = 0;
  bx.globalAlpha = 0.55 + 0.2 * Math.sin(t / 300);
  bx.fillStyle = '#aa44ff';
  bx.font = `${Math.round(sz * 0.15)}px serif`;
  bx.textAlign = 'center';
  bx.fillText('⛓', x, wy - sz * 0.58);
  bx.globalAlpha = 1;
}

// Dread: a dark shadow pooling and pulsing around the wizard
function drawAuraDread({ x, wy, sz, t }) {
  bx.globalAlpha = 0.14 + 0.08 * Math.sin(t / 240);
  bx.fillStyle = '#3a0a5a';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.66, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  bx.strokeStyle = `rgba(150,60,210,${0.35 + 0.2 * Math.sin(t / 320)})`;
  bx.lineWidth = 1.5;
  bx.shadowColor = '#6a1aa0';
  bx.shadowBlur = 8;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.66, 0, Math.PI * 2);
  bx.stroke();
  bx.shadowBlur = 0;
}

// Bewitched: mirror shimmer
function drawAuraBewitched({ x, wy, sz, t }) {
  bx.globalAlpha = 0.12 + 0.07 * Math.sin(t / 300);
  bx.fillStyle = '#ff88ff';
  bx.beginPath();
  bx.arc(x, wy, sz * 0.68, 0, Math.PI * 2);
  bx.fill();
  bx.globalAlpha = 1;
  bx.strokeStyle = `rgba(255,140,255,${0.4 + 0.2 * Math.sin(t / 280)})`;
  bx.lineWidth = 1.5;
  bx.shadowColor = '#ff88ff';
  bx.shadowBlur = 7;
  bx.beginPath();
  bx.arc(x, wy, sz * 0.68, 0, Math.PI * 2);
  bx.stroke();
  bx.shadowBlur = 0;
}

// Blades (Weizan): orbiting silver blades
function drawAuraBlades({ state, x, wy, sz, t }) {
  const n = state.blades;
  for (let i = 0; i < n; i++) {
    const a = t / 800 + (i / n) * Math.PI * 2;
    const bx2 = x + Math.cos(a) * sz * 0.82,
      by2 = wy + Math.sin(a) * sz * 0.46;
    bx.save();
    bx.translate(bx2, by2);
    bx.rotate(a + Math.PI / 4);
    bx.globalAlpha = 0.85 + 0.12 * Math.sin(t / 300 + i * 1.4);
    bx.fillStyle = '#ccddff';
    bx.shadowColor = '#aabbee';
    bx.shadowBlur = 6;
    bx.beginPath();
    bx.moveTo(0, -sz * 0.075);
    bx.lineTo(sz * 0.018, sz * 0.075);
    bx.lineTo(-sz * 0.018, sz * 0.075);
    bx.closePath();
    bx.fill();
    bx.shadowBlur = 0;
    bx.restore();
  }
  bx.globalAlpha = 1;
}
