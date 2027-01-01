// Air strikes (the cyclone) and Water strikes (the wave).

// Air: a cyclone spins up around the target, tightens, and the damage lands at its peak; then it blows apart.
// Water: a wall of water rises beside the target, curls over and crashes down on them in a splash.
// Both scale with the damage (elemFxScale). gs.elemFx holds them; a Drenched wizard also drips water here.
const CYCLONE_FORM_MS = 1000,
  CYCLONE_GUST_MS = 380,
  CYCLONE_FADE_MS = 450,
  WAVE_RISE_MS = 650,
  WAVE_CURL_MS = 300,
  WAVE_FADE_MS = 500;

function elemFxScale(dmg) {
  return 0.75 + Math.min(0.6, Math.max(1, dmg) / 45);
}

function spawnCyclone(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  gs.elemFx = gs.elemFx || [];
  const sz = wizSize(tgt),
    s = elemFxScale(dmg);
  anim(who, 'cast', CYCLONE_FORM_MS);
  const from = castFrom(who, seatX(who), wizMidY(who)); // the gust leaves the caster's staff first, so it reads as a strike, not a ward
  gs.elemFx.push({
    type: 'cyclone',
    x: seatX(tgt),
    feet: wizFeetY(),
    h: sz * 1.05 * s,
    w: sz * 0.42 * s,
    s,
    start: Date.now(),
    cb,
    fired: false,
    fx: from[0],
    fy: from[1],
    ty: wizMidY(tgt),
    gusts: Array.from({ length: 7 }, () => ({
      d: Math.random() * 0.35,
      off: (Math.random() - 0.5) * sz * 0.35,
      len: 0.18 + Math.random() * 0.2,
      wob: Math.random() * 6.28
    })),
    dust: Array.from({ length: Math.round(12 + s * 8) }, () => ({
      a: Math.random() * 6.28,
      r: 0.5 + Math.random() * 0.8,
      u: Math.random() * 0.35,
      sz: 1.5 + Math.random() * 2.5
    })),
    spin: Math.random() < 0.5 ? -1 : 1,
    streaks: Array.from({ length: Math.round(10 + s * 6) }, (_, i) => ({
      u: Math.random(),
      a: Math.random() * 6.28,
      len: 0.6 + Math.random() * 1.1
    })),
    motes: Array.from({ length: Math.round(14 + s * 8) }, () => ({
      u: Math.random(),
      a: Math.random() * 6.28,
      r: 0.3 + Math.random() * 0.9
    }))
  });
}

function spawnWave(who, tgt, dmg, cb) {
  if (simMode) {
    if (cb) cb();
    return;
  }
  gs.elemFx = gs.elemFx || [];
  const sz = wizSize(tgt),
    s = elemFxScale(dmg),
    dir = seatX(tgt) > seatX(who) ? 1 : -1; // crashes away from the caster
  anim(who, 'cast', WAVE_RISE_MS + WAVE_CURL_MS);
  gs.elemFx.push({
    type: 'wave',
    x: seatX(tgt),
    feet: wizFeetY(),
    H: sz * 0.85 * s,
    W: sz * 0.62 * s,
    s,
    dir,
    start: Date.now(),
    cb,
    fired: false
  });
}

function tickElemFx() {
  const now = Date.now();
  gs.elemFx = (gs.elemFx || []).filter(
    f =>
      !f.fired ||
      now - f.start <
        (f.type === 'cyclone'
          ? CYCLONE_FORM_MS + CYCLONE_FADE_MS
          : WAVE_RISE_MS + WAVE_CURL_MS + WAVE_FADE_MS)
  );
  gs.elemFx.forEach(f => {
    const age = now - f.start;
    bx.save();
    if (f.type === 'cyclone') {
      // 1. the gust: wind streaks shoot from the caster to the target
      const gt = Math.min(1, age / CYCLONE_GUST_MS);
      if (gt < 1 && f.fx != null) {
        bx.lineCap = 'round';
        f.gusts.forEach(g => {
          const t = Math.min(1, Math.max(0, (gt - g.d) / (1 - g.d)));
          if (t <= 0) return;
          const hx = f.fx + (f.x - f.fx) * t,
            tx = f.fx + (f.x - f.fx) * Math.max(0, t - g.len);
          const yAt = x => {
            const u = (x - f.fx) / (f.x - f.fx || 1);
            return f.fy + (f.ty - f.fy) * u + g.off * Math.sin(u * 3.14) + Math.sin(u * 9 + g.wob) * 4;
          };
          bx.globalAlpha = 0.85 * (1 - t * 0.3);
          bx.strokeStyle = '#e8fffa';
          bx.lineWidth = 2 + f.s;
          bx.beginPath();
          for (let j = 0; j <= 8; j++) {
            const x = tx + ((hx - tx) * j) / 8;
            j ? bx.lineTo(x, yAt(x)) : bx.moveTo(x, yAt(x));
          }
          bx.stroke();
        });
      }
      // 2. the funnel winds up round the target (after the gust lands), 3. it bursts as the damage lands
      const form = Math.max(
          0,
          Math.min(1, (age - CYCLONE_GUST_MS * 0.7) / (CYCLONE_FORM_MS - CYCLONE_GUST_MS * 0.7))
        ),
        fade = f.fired ? Math.max(0, 1 - (age - CYCLONE_FORM_MS) / CYCLONE_FADE_MS) : 1;
      const burst = f.fired ? (age - CYCLONE_FORM_MS) / CYCLONE_FADE_MS : 0;
      const spinA = spinAngle(now, Math.max(180, 520 - form * 300)) * f.spin;
      // dust and grit kicked up at the target's feet
      f.dust.forEach(d => {
        const a = d.a + spinA * 1.3,
          rw = f.w * d.r * (1 + burst * 2.2),
          yy = f.feet - d.u * f.h * form;
        bx.globalAlpha = 0.75 * fade * form;
        bx.fillStyle = '#8a7d6a';
        bx.beginPath();
        bx.arc(f.x + Math.cos(a) * rw, yy + Math.sin(a) * rw * 0.22, d.sz * (0.6 + f.s * 0.4), 0, 6.28);
        bx.fill();
      });
      // funnel: wide at the top, tight at the feet; it tightens as it forms
      f.streaks.forEach(k => {
        const yy = f.feet - k.u * f.h,
          rw = f.w * (0.35 + k.u * 0.9) * (1.3 - form * 0.3) * (1 + burst * 1.6);
        const a0 = k.a + spinA * (1 + k.u * 0.4);
        bx.globalAlpha = 0.8 * fade * form;
        bx.strokeStyle = k.u > 0.5 ? '#f4fffd' : '#7fd6c8';
        bx.lineWidth = 1.8 + f.s * 1.1;
        bx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const a = a0 + (j / 10) * k.len;
          const px = f.x + Math.cos(a) * rw,
            py = yy + Math.sin(a) * rw * 0.22;
          j ? bx.lineTo(px, py) : bx.moveTo(px, py);
        }
        bx.stroke();
      });
      f.motes.forEach(m => {
        const a = m.a + spinA * 1.6,
          yy = f.feet - m.u * f.h * 0.9,
          rw = f.w * m.r * (1 + burst * 2);
        bx.globalAlpha = 0.7 * fade * form;
        bx.fillStyle = '#c8f4ec';
        bx.beginPath();
        bx.arc(f.x + Math.cos(a) * rw, yy + Math.sin(a) * rw * 0.22, 1.4 + f.s, 0, 6.28);
        bx.fill();
      });
      // the blow: a horizontal shock ring at the peak
      if (f.fired && burst < 1) {
        bx.globalAlpha = 0.8 * (1 - burst);
        bx.strokeStyle = '#ffffff';
        bx.lineWidth = 3 * (1 - burst) + 1;
        bx.beginPath();
        bx.ellipse(
          f.x,
          f.feet - f.h * 0.45,
          f.w * (0.6 + burst * 2.4),
          f.w * (0.6 + burst * 2.4) * 0.3,
          0,
          0,
          6.28
        );
        bx.stroke();
      }
      if (!f.fired && age >= CYCLONE_FORM_MS) {
        f.fired = true;
        spawnParts(f.x, f.feet - f.h * 0.45, '#e8fffa', Math.round(14 + f.s * 10));
        if (f.s > 1.1) quake(6, 250);
        if (f.cb) f.cb();
      }
    } else if (f.type === 'wave') {
      // height rises, then the crest curls over the target, then it all collapses in spray
      const rise = Math.min(1, age / WAVE_RISE_MS),
        curl = Math.max(0, Math.min(1, (age - WAVE_RISE_MS) / WAVE_CURL_MS));
      const fall = f.fired ? Math.min(1, (age - WAVE_RISE_MS - WAVE_CURL_MS) / WAVE_FADE_MS) : 0;
      const h = f.H * rise * (1 - fall * 0.9),
        x0 = f.x - f.dir * f.W * 0.85,
        x1 = f.x + f.dir * f.W * 0.35; // starts behind (caster side) and reaches over them
      const crestX = x0 + (x1 - x0) * (0.35 + 0.65 * curl),
        crestY = f.feet - h;
      const g = bx.createLinearGradient(0, crestY, 0, f.feet);
      g.addColorStop(0, 'rgba(150,210,255,.62)');
      g.addColorStop(0.45, 'rgba(50,130,235,.42)');
      g.addColorStop(1, 'rgba(20,70,170,.3)');
      bx.globalAlpha = 1 - fall;
      bx.fillStyle = g;
      bx.beginPath();
      bx.moveTo(x0 - f.dir * f.W * 0.2, f.feet);
      bx.quadraticCurveTo(x0, crestY + h * 0.25, crestX - f.dir * f.W * 0.15, crestY);
      bx.quadraticCurveTo(
        crestX + f.dir * f.W * 0.25,
        crestY + h * 0.08 * curl,
        crestX + f.dir * f.W * 0.2 * (1 + curl),
        crestY + h * 0.35 * curl
      ); // the curling lip
      bx.quadraticCurveTo(crestX, crestY + h * 0.5, x1, f.feet);
      bx.closePath();
      bx.fill();
      // swell lines inside the water, following its curve
      bx.save();
      bx.clip();
      bx.strokeStyle = 'rgba(210,235,255,.35)';
      bx.lineWidth = 1.4;
      for (let b = 1; b <= 4; b++) {
        const yb = crestY + (h * b) / 5;
        bx.beginPath();
        for (let j = 0; j <= 10; j++) {
          const u = j / 10,
            px = x0 + (x1 - x0) * u * (1 + curl * 0.3) - f.dir * f.W * 0.2,
            py = yb + Math.sin(u * 7 + age / 120 + b) * 3 * f.s;
          j ? bx.lineTo(px, py) : bx.moveTo(px, py);
        }
        bx.stroke();
      }
      bx.restore();
      // foam along the crest
      bx.strokeStyle = 'rgba(235,248,255,.9)';
      bx.lineWidth = 2 + f.s * 1.5;
      bx.lineCap = 'round';
      bx.beginPath();
      for (let j = 0; j <= 8; j++) {
        const u = j / 8,
          px = crestX - f.dir * f.W * 0.15 + u * f.dir * f.W * 0.35 * (1 + curl),
          py = crestY + Math.sin(u * 9 + age / 90) * 2 + u * h * 0.3 * curl;
        j ? bx.lineTo(px, py) : bx.moveTo(px, py);
      }
      bx.stroke();
      if (!f.fired && age >= WAVE_RISE_MS + WAVE_CURL_MS) {
        f.fired = true;
        for (let j = 0; j < Math.round(18 + f.s * 14); j++)
          gs.parts.push({
            x: f.x + (Math.random() - 0.5) * f.W,
            y: f.feet - f.H * 0.4 * Math.random(),
            col: Math.random() < 0.5 ? '#5aa8ff' : '#e0f0ff',
            vx: (Math.random() - 0.5) * 5,
            vy: -2 - Math.random() * 4,
            sz: 2 + Math.random() * 3,
            life: 1,
            dec: 0.02 + Math.random() * 0.02
          });
        if (f.s > 1.1) gs.quake = { start: Date.now(), ms: 260, amp: 3 };
        if (f.cb) f.cb();
      }
    }
    bx.restore();
  });
  // Drenched wizards drip
  if (!simMode)
    PLAYERS.forEach(w => {
      const st = gs[w];
      if (st && !st.out && effectsOf(st, 'drenched').length && Math.random() < 0.18)
        gs.parts.push({
          x: seatX(w) + (Math.random() - 0.5) * wizSize(w) * 0.4,
          y: wizMidY(w) - wizSize(w) * 0.2,
          col: '#5aa8ff',
          vx: (Math.random() - 0.5) * 0.3,
          vy: 1 + Math.random() * 1.5,
          sz: 1.6 + Math.random() * 1.6,
          life: 1,
          dec: 0.025
        });
    });
}
