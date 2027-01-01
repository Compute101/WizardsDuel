// Drawing a wizard with everything that is on them.

// Feet at (x, y), sz tall. shielded: their ward's HP; state: what wizVisuals says is on them.
function drawWiz(x, y, sz, col, flip, animName, shielded, wardActive, who, foresightActive, state) {
  const t = Date.now(),
    a = {
      state,
      x,
      y,
      wy: y - sz * 0.5, // the body's middle
      sz,
      t,
      col,
      flip,
      who,
      fShield: auraFade(who, 'shield', shielded > 0),
      fWard: auraFade(who, 'ward', wardActive > 0),
      fSight: auraFade(who, 'foresight', !!foresightActive),
      fCounter: auraFade(who, 'counter', !!(state && state.counter))
    },
    fVine = auraFade(who, 'entangle', !!(state && state.entangled > 0));
  bx.save();

  // Auras (wards, buffs, debuffs) are drawn as circles around (x, y-sz*.5); squash them into an
  // upright oval centred on the sprite, so they hug the tall figure and stay on screen
  bx.save();
  bx.translate(x, y - sz * 0.62);
  bx.scale(AURA_SX, AURA_SY);
  bx.translate(-x, -(y - sz * 0.5));
  if (foresightActive) drawForesight(a);
  if (shielded > 0) drawWardBubble(a);
  if (wardActive > 0) drawWardSpokes(a);
  drawAuras(a);
  bx.restore();

  // Behind them
  if (state && state.shark > 0) drawFathomCircling(a);
  if (shielded > 0) drawWardsBehind(a);
  if (state && state.simulacra && state.simulacra.length > 0) drawSimulacra(a);
  if (fVine > 0) drawEntangleVines(x, y, sz, fVine, t, 'back');

  drawFigure(a, animName);
  bx.restore();

  // In front of them: skeletons stand before their master and the ward, so they're drawn last
  if (fVine > 0) drawEntangleVines(x, y, sz, fVine, t, 'front');
  if (shielded > 0) drawWardsInFront(a);
  drawBoneTotem(x, y, sz, who, flip, auraFade(who, 'boneTotem', !!(state && state.boneTotem > 0)), t);
  if (state && state.skeletons && state.skeletons.length)
    drawSkeletons(x, y, sz, who, flip, state.skeletons, t);
  if (state && state.guards > 0) drawBodyguards(x, y, sz, who, flip, state.guards, t);
}

// The wizard's own figure: faint while hidden, grey as stone, bobbing, lunging or shaking as the moment asks
function drawFigure({ state, x, y, sz, t, col, flip, who }, animName) {
  if (state && state.invisible > 0) bx.globalAlpha = 0.35;
  else if (state && state.infernalGate > 0) bx.globalAlpha = 0.55 + 0.25 * Math.sin(t / 180);
  else if (state && state.blink > 0) bx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t / 350));
  if (state && state.stoneskin > 0 && state.stoneskinHp > 0) bx.filter = 'grayscale(0.75) sepia(0.15)';
  const img = sprites[who];
  if (!img || spriteStatus[who] !== 'ready') return drawPlainFigure({ x, y, sz, t, col, flip }, animName);
  const lift = animName === 'cast' ? -sz * 0.06 : 0;
  const shake = animName === 'hit' ? Math.sin(t / 60) * sz * 0.03 : 0;
  const bob = animName === 'idle' ? Math.sin(t / 500 + x) * sz * 0.015 : 0;
  // Drawn a bit taller than sz: the auras around it (radius ~0.82×sz) still enclose it
  const sk = gs[who] && skinOn(gs[who]);
  drawSprite(
    img,
    animName,
    animState[who].frame,
    x,
    y + lift + shake + bob,
    sz * SPRITE_SCALE,
    flip,
    seatSpriteWidth(who),
    sk ? { col: sk.col, alpha: sk.alpha, shine: sk.shine } : null
  );
  drawStaffGlow(
    who,
    img,
    animName,
    x,
    y + lift + shake + bob,
    sz * SPRITE_SCALE,
    flip,
    seatSpriteWidth(who),
    t
  );
}

// Until the sprite has loaded: a robe, a hat and a staff
function drawPlainFigure({ x, y, sz, t, col, flip }, animName) {
  if (flip) {
    bx.scale(-1, 1);
    x = -x;
  }
  const bob = animName === 'idle' ? Math.sin(t / 500 + x) * 0.015 * sz : 0;
  const lift = animName === 'cast' ? -sz * 0.06 : 0;
  const shake = animName === 'hit' ? Math.sin(t / 60) * 0.03 * sz : 0;
  const dy = bob + lift + shake;
  bx.fillStyle = col;
  bx.beginPath();
  bx.moveTo(x - sz * 0.33, y + dy);
  bx.lineTo(x - sz * 0.27, y - sz * 0.48 + dy);
  bx.lineTo(x + sz * 0.27, y - sz * 0.48 + dy);
  bx.lineTo(x + sz * 0.33, y + dy);
  bx.closePath();
  bx.fill();
  bx.beginPath();
  bx.moveTo(x - sz * 0.27, y - sz * 0.48 + dy);
  bx.lineTo(x, y - sz * 1.12 + dy);
  bx.lineTo(x + sz * 0.27, y - sz * 0.48 + dy);
  bx.closePath();
  bx.fill();
  bx.fillStyle = 'rgba(0,0,0,0.25)';
  bx.fillRect(x - sz * 0.31, y - sz * 0.5 + dy, sz * 0.62, sz * 0.07);
  bx.fillStyle = '#f5deb3';
  bx.beginPath();
  bx.ellipse(x, y - sz * 0.63 + dy, sz * 0.19, sz * 0.21, 0, 0, Math.PI * 2);
  bx.fill();
  bx.fillStyle = '#222';
  bx.fillRect(x - sz * 0.1, y - sz * 0.68 + dy, sz * 0.055, sz * 0.055);
  bx.fillRect(x + sz * 0.04, y - sz * 0.68 + dy, sz * 0.055, sz * 0.055);
  const sfx = x + sz * 0.3,
    stopY = y - sz * 0.88 + dy + (animName === 'cast' ? -sz * 0.07 : 0);
  bx.strokeStyle = '#8B6914';
  bx.lineWidth = 2.5;
  bx.beginPath();
  bx.moveTo(sfx, y + dy);
  bx.lineTo(sfx, stopY);
  bx.stroke();
  const op = 0.5 + 0.5 * Math.sin(t / 400);
  bx.fillStyle = animName === 'cast' ? `rgba(255,220,50,${0.8 + op * 0.2})` : col;
  bx.shadowColor = animName === 'cast' ? '#ffff88' : col;
  bx.shadowBlur = animName === 'cast' ? 18 : 7;
  bx.beginPath();
  bx.arc(sfx, stopY, sz * 0.09, 0, Math.PI * 2);
  bx.fill();
  bx.shadowBlur = 0;
  bx.fillStyle = '#2a1a4a';
  bx.fillRect(x - sz * 0.24, y - sz * 0.02 + dy, sz * 0.17, sz * 0.08);
  bx.fillRect(x + sz * 0.07, y - sz * 0.02 + dy, sz * 0.17, sz * 0.08);
}

// Entangle (Sylvara): thorny vines burst from the ground and coil up the wizard's legs, so it's plain who's
// held (in a field battle they can't move, see js/field_battle.js). Three stems wind round in a helix; the
// parts behind the legs are drawn before the sprite ('back'), the rest in front ('front'), so they wrap.
// `f` (auraFade) grows them up out of the ground and lets them sink back when the curse ends.
function drawEntangleVines(x, y, sz, f, t, side) {
  const H = sz * 0.62 * f,
    R = sz * 0.24,
    N = 30;
  bx.save();
  bx.lineCap = 'round';
  if (side === 'back') {
    // the churned earth and roots they came up through
    bx.globalAlpha = 0.75 * f;
    bx.fillStyle = '#2e2212';
    bx.beginPath();
    bx.ellipse(x, y, sz * 0.34, sz * 0.075, 0, 0, Math.PI * 2);
    bx.fill();
    bx.strokeStyle = '#3f6b25';
    bx.lineWidth = Math.max(1.5, sz * 0.022);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.4,
        r = sz * (0.3 + 0.06 * Math.sin(i * 2.3));
      bx.beginPath();
      bx.moveTo(x + Math.cos(a) * sz * 0.12, y + Math.sin(a) * sz * 0.03);
      bx.quadraticCurveTo(
        x + Math.cos(a + 0.4) * r * 0.8,
        y + Math.sin(a + 0.4) * r * 0.2,
        x + Math.cos(a) * r,
        y + Math.sin(a) * r * 0.24
      );
      bx.stroke();
    }
  }
  bx.globalAlpha = f;
  const sway = Math.sin(t / 900) * 0.25;
  for (let i = 0; i < 3; i++) {
    const ph = (i / 3) * Math.PI * 2;
    const at = s => {
      const a = s * Math.PI * 3.2 + ph + sway * s,
        r = R * (1 - s * 0.35) * (1 + 0.08 * Math.sin(t / 400 + i + s * 6));
      return { x: x + Math.cos(a) * r, y: y - s * H + Math.sin(a) * r * 0.28, front: Math.sin(a) > 0, s };
    };
    // the stem, a segment at a time on the side it's on
    for (let k = 0; k < N; k++) {
      const p = at(k / N),
        q = at((k + 1) / N);
      if ((side === 'front') !== q.front) continue;
      const w = sz * 0.065 * (1 - p.s * 0.55);
      bx.strokeStyle = q.front ? '#3d8a2c' : '#1f4a17';
      bx.lineWidth = Math.max(1.2, w);
      bx.beginPath();
      bx.moveTo(p.x, p.y);
      bx.lineTo(q.x, q.y);
      bx.stroke();
      if (q.front) {
        // a highlight down the stem
        bx.strokeStyle = 'rgba(160,230,120,0.5)';
        bx.lineWidth = Math.max(0.6, w * 0.3);
        bx.beginPath();
        bx.moveTo(p.x, p.y - w * 0.25);
        bx.lineTo(q.x, q.y - w * 0.25);
        bx.stroke();
      }
      // thorns and leaves along it
      if (k % 5 === 2) {
        const dir = q.x > p.x ? 1 : -1;
        if (k % 10 === 2) {
          bx.fillStyle = q.front ? '#6ccf4a' : '#2f6a22';
          bx.beginPath();
          bx.ellipse(
            q.x + dir * sz * 0.04,
            q.y - sz * 0.02,
            sz * 0.05,
            sz * 0.022,
            dir * 0.6,
            0,
            Math.PI * 2
          );
          bx.fill();
        } else {
          bx.strokeStyle = q.front ? '#c8d890' : '#4a5a30';
          bx.lineWidth = Math.max(0.8, sz * 0.012);
          bx.beginPath();
          bx.moveTo(q.x, q.y);
          bx.lineTo(q.x - dir * sz * 0.03, q.y - sz * 0.035);
          bx.stroke();
        }
      }
    }
    // a curled tip, in front once it's grown
    if (side === 'front' && f > 0.6) {
      const p = at(1);
      bx.strokeStyle = '#4fa036';
      bx.lineWidth = Math.max(1, sz * 0.018);
      bx.beginPath();
      bx.arc(p.x, p.y - sz * 0.03, sz * 0.03, Math.PI * 0.5 + i, Math.PI * 2 + i);
      bx.stroke();
    }
  }
  bx.restore();
}

// drawWiz draws status visuals from these field names (originally per-spell state); map each
// enchantment, by the spell id that cast it, onto the visual that fits it
const WIZ_VISUAL_BY_ID = {
  entangle: 'entangled',
  timedrain: 'timeDrain',
  counter: 'counter',
  candle: 'candle',
  blizzard: 'blizzard',
  singularity: 'voidCollapse',
  frostarmor: 'frostArmor',
  dragonscales: 'dragonScales',
  stonesoul: 'stonesoul',
  galvanize: 'charge',
  conductivity: 'conductivity',
  agony: 'agony',
  silence: 'silence',
  corruption: 'corruption',
  vanish: 'invisible',
  hide: 'invisible',
  blink: 'blink',
  infernalmantle: 'infernalGate',
  plague: 'plague',
  maggotcloud: 'maggotCloud',
  bonetotem: 'boneTotem',
  enthral: 'enthralled',
  control: 'controlled',
  veil: 'veil',
  arcaneweave: 'arcaneWeave',
  curseyears: 'yearsCurse',
  dansemacabre: 'danse',
  spellbind: 'spellbound',
  bewitch: 'bewitched',
  chill: 'frozen',
  frostbite: 'frozen',
  dread: 'dread',
  warpaint: 'resist',
  ironpatience: 'resist',
  heal: 'regen',
  rootsong: 'regen',
  drenched: 'drenched'
};

function wizVisuals(st) {
  const v = {
    blades: st.blades,
    skeletons: st.skeletons,
    simulacra: st.simulacra,
    shark: st.shark,
    guards: st.guards
  };
  st.effects.forEach(e => {
    const k = WIZ_VISUAL_BY_ID[e.id];
    if (k) v[k] = e.type === 'weave' ? e.charges : e.rounds || 1;
    if (e.type === 'empower') v.empowered = true;
    if (e.type === 'dot' && e.id.startsWith('dot-')) v[e.elem === 'fire' ? 'burn' : 'poison'] = 1; // strike riders
  });
  if (st.shieldType) {
    v.wardCol = wardCol(st);
    v.wardElem = st.shieldType;
    v.wardHp = st.shieldHp;
  }
  // Layered wards beneath the outer one, outermost first: drawn as smaller bubbles inside it
  if (st.shieldType && st.wardInner && st.wardInner.length)
    v.wardInner = st.wardInner
      .slice()
      .reverse()
      .map(l => ({ wardCol: elemById(l.type).col, wardElem: l.type, wardHp: l.hp, sealed: !!l.sealed }));
  if (st.wardSealed) v.wardSealed = true;
  if (st.wardSig === 'flameshield') v.flameShield = 1;
  if (st.wardSig === 'stoneskin') {
    v.stoneskin = 1;
    v.stoneskinHp = st.shieldHp;
  }
  return v;
}
