// Wards: raising, layering, topping up, sealing, breaking, and what a dispel does to them.

// Seal Ward: seals the outer ward (sealAll: every layer). It resolves with Protection, before any
// Dispel or Damage this round, so the ward it was paid for is still there.
function executeSeal(who) {
  const st = gs[who],
    x = seatX(who);
  if (!hasWard(st)) {
    addFloat(x, bH * 0.3, '🔒 No ward to seal', '#aaaacc', 12);
    return;
  }
  const all = !!seatCfg(who).sealAll;
  let n = 0;
  if (!st.wardSealed) {
    st.wardSealed = true;
    n++;
  }
  if (all)
    (st.wardInner || []).forEach(l => {
      if (!l.sealed && wardKind(l.type) === 'magic') {
        l.sealed = true;
        n++;
      }
    });
  st.wardStats.sealed += n;
  addFloat(
    x,
    bH * 0.28,
    '🔒 ' + (all && wardLayers(st) > 1 ? 'Every ward sealed' : 'Ward sealed'),
    '#ffd75a',
    15
  );
  vfxPhaseIn(x, wizMidY(x), ['#ffd75a', '#ffe9a8', '#ffffff'], 18);
  anim(who, 'shield', 700);
}

// A ward's bubble and its block / shatter sparks take its element's colour
function wardCol(st) {
  return st.shieldType ? elemById(st.shieldType).col : '#4af0ff';
}

// Layered wards (WARD_RULES.layers): the outer layer is shield / shieldHp / shieldType / wardRetaliate /
// wardSig, exactly as a single ward always was, so every check of "the ward" reads the one you'd hit.
// The layers beneath wait in st.wardInner (innermost first) and step out when the outer one falls.
function wardLayers(st) {
  return hasWard(st) ? 1 + (st.wardInner || []).length : 0;
}

function wardTotal(st) {
  return hasWard(st) ? st.shieldHp + (st.wardInner || []).reduce((a, l) => a + l.hp, 0) : 0;
}

// A ward raised by a signature with holdWear (Durin's Bedrock) doesn't wear at round end; topping it up
// with a plain ward of its element keeps the signature, and the hold
const _holdWear = {};

function sigHoldsWear(id) {
  if (!id) return false;
  if (_holdWear[id] == null)
    _holdWear[id] = Object.values(CHAR_DEFS).some(c =>
      (c.spells || []).some(s => s.id === id && s.el && s.el.holdWear)
    );
  return _holdWear[id];
}

function setOuterWard(st, l) {
  st.shield = ELEM_WARD_ROUNDS || 1; // with no timer, shield just marks a ward as up
  st.shieldHp = l.hp;
  st.shieldType = l.type;
  st.wardRetaliate = l.retaliate || 0;
  st.wardSig = l.sig || null;
  st.wardSealed = !!l.sealed;
  st.wardTop = l.top || l.hp; // wardTop: what it was raised with (a Water ward's tide)
}

// Takes the outer layer off; the next one in steps out. Returns that layer, or null if none was left.
function clearOuterWard(st) {
  st.shield = 0;
  st.shieldHp = 0;
  st.shieldType = null;
  st.wardRetaliate = 0;
  st.wardSig = null;
  st.wardSealed = false;
  const next = st.wardInner && st.wardInner.pop();
  if (next) setOuterWard(st, next);
  return next || null;
}

function clearAllWards(st) {
  st.wardInner = [];
  clearOuterWard(st);
}

// e.g. "35" or "🔒35 ‹🔥20›" — the outer ward's HP, then each layer beneath it (🔒: sealed)
function wardLabel(st) {
  // (word joiners keep each layer's label from wrapping in the middle)
  const J = '\u2060';
  return (
    (st.wardSealed ? '🔒' + J : '') +
    st.shieldHp +
    (st.wardInner || [])
      .slice()
      .reverse()
      .map(l => ' ‹' + J + (l.sealed ? '🔒' + J : '') + elemById(l.type).icon + J + l.hp + J + '›')
      .join('')
  );
}

function wardSealCount(st) {
  return hasWard(st) ? (st.wardSealed ? 1 : 0) + (st.wardInner || []).filter(l => l.sealed).length : 0;
}

function sealCost(who) {
  return Math.max(0, SEAL.cost + (seatCfg(who).sealCostMod || 0));
}

// Is there a ward to seal? (sealAll: any unsealed layer)
function sealTargetable(who) {
  const st = gs[who];
  if (!WARD_RULES.seals || !hasWard(st) || wardKind(st.shieldType) !== 'magic') return false; // a Guard can't be sealed
  if (WARD_RULES.stackSeal === false && wardLayers(st) > 1) return false; // a stack can't be sealed
  return !st.wardSealed || (!!seatCfg(who).sealAll && (st.wardInner || []).some(l => !l.sealed));
}

function isSeal(action) {
  return action.cat === 'protect' && !!action.self;
}

function canSeal(who) {
  return (
    !catUnlearnt(who, 'protect') &&
    sealTargetable(who) &&
    !!sealSlot(who) &&
    !catLocked(who, 'protect') &&
    !hasFreeSpell(who) &&
    gs[who].mana >= sealCost(who)
  );
}

// Topping up (WARD_RULES.boost): +the cast's HP, up to boostCap × it, never below what's there
function wardBoostTo(hp, power) {
  return Math.max(hp, Math.min(hp + power, Math.round(power * WARD_RULES.boostCap)));
}

// noBoost: a buff's light side-ward (Blink) never tops up or layers, only raises (or replaces) the outer one
// sig: a signature ward's id (its twist: Flame Shield, Stonehide, …), set on whichever layer it lands on
function raiseWard(who, elem, power, retaliate, noBoost, sig) {
  const st = gs[who],
    el = elemById(elem),
    ws = st.wardStats,
    x = seatX(who);
  const inner = (st.wardInner || []).find(l => l.type === elem);
  if (!noBoost && WARD_RULES.boost && hasWard(st) && (st.shieldType === elem || inner)) {
    // Boost: the ward keeps its signature twist unless this recast brings its own
    const l = st.shieldType === elem ? null : inner,
      was = l ? l.hp : st.shieldHp,
      now = wardBoostTo(was, power);
    if (l) {
      l.hp = now;
      l.top = Math.max(l.top || 0, now);
      l.retaliate = Math.max(l.retaliate || 0, retaliate || 0);
      if (sig) l.sig = sig;
    } else {
      st.shieldHp = now;
      st.wardTop = Math.max(st.wardTop || 0, now);
      st.wardRetaliate = Math.max(st.wardRetaliate || 0, retaliate || 0);
      if (sig) st.wardSig = sig;
    }
    ws.boosted++;
    ws.peak = Math.max(ws.peak, wardTotal(st));
    addFloat(
      x,
      bH * 0.28,
      '🛡 ' + el.name + ' Ward +' + (now - was) + ' → ' + now + (l ? ' (beneath)' : ''),
      el.col,
      14
    );
    VFX.wardRaise(x, el.col);
    return;
  }
  // A ward in a new element goes on over the one already up, while there's room for another layer;
  // otherwise it replaces the outer layer
  const over =
    !noBoost && WARD_RULES.layers > 1 && hasWard(st) && layersOfKind(st, 'magic') < WARD_RULES.layers;
  // stackSeal false: a stack can't hold a seal, so a layer over a sealed ward breaks the seal
  if (over) {
    st.wardInner.push({
      hp: st.shieldHp,
      type: st.shieldType,
      retaliate: st.wardRetaliate,
      sig: st.wardSig,
      sealed: st.wardSealed && WARD_RULES.stackSeal !== false,
      top: st.wardTop
    });
    ws.layered++;
  }
  const under = over && elemById(st.wardInner[st.wardInner.length - 1].type);
  setOuterWard(st, { hp: power, type: elem, retaliate, sig });
  ws.raised++;
  ws.peak = Math.max(ws.peak, wardTotal(st));
  addFloat(
    x,
    bH * 0.28,
    '🛡 ' + el.name + ' Ward ' + power + (under ? ' over ' + under.icon : ''),
    el.col,
    14
  );
  VFX.wardRaise(x, el.col);
}

// unravel: a dispel took it down, so it comes apart in spiralling threads instead of shattering
// With layers, the next ward in steps out (the bubble beneath takes over)
function breakWard(st, x, unravel) {
  const col = wardCol(st);
  const next = clearOuterWard(st);
  addFloat(x, bH * 0.24, unravel ? '🛡 UNRAVELLED!' : '🛡 SHATTERED!', col, 18);
  (unravel ? VFX.wardUnravelled : VFX.wardShatter)(x, col);
  if (next) {
    const el = elemById(next.type);
    addFloat(x, bH * 0.16, '🛡 ' + el.icon + ' ' + el.name + ' ward beneath holds ' + next.hp, el.col, 13);
  }
}

// A ward takes the hit first; strip enchantments only when there's no ward to protect them
// Layers: a Greater dispel (tier ELEM_DISPEL_ALL_TIER) that breaks a layer carries what's left of its
// power into the next one, and if it breaks the last with power to spare it strips every buff too.
// A lesser dispel stops at the layer it breaks.
function stackGuarded(st) {
  return !!WARD_RULES.stackGuard && wardLayers(st) > 1;
}

function elemWardDispel(tgt, elem, power, tier) {
  const ts = gs[tgt],
    tx = seatX(tgt);
  ts.thornsCut = gs.round; // Ysbail's briar doesn't grow back this round (briarRegrow)
  const through = WARD_RULES.layers > 1 && tier >= ELEM_DISPEL_ALL_TIER,
    stack = layersOfKind(ts, 'magic');
  // Stack Guard: a stack of two or more layers turns aside anything but a Greater dispel (curses too)
  if (stackGuarded(ts) && !(tier >= ELEM_DISPEL_ALL_TIER)) {
    addFloat(tx, bH * 0.3, '🛡 The stack holds', '#ffd75a', 14);
    VFX.wardUnravel(tx, wardCol(ts));
    return;
  }
  // A dispel unravels magic wards only: a Guard is no spell (only a Grapple breaks it)
  while (power > 0) {
    const li = wardLayerOfKind(ts, 'magic');
    if (li == null) break;
    const L = layerAt(ts, li),
      col = elemById(L.type).col;
    // A seal takes the dispel; only a Greater one goes on to hit the ward behind it
    if (L.sealed) {
      const soak = WARD_RULES.sealSoak || 0;
      if (power < soak) {
        addFloat(tx, bH * 0.3, '🔒 The seal holds', '#ffd75a', 14);
        VFX.wardUnravel(tx, '#ffd75a');
        return;
      }
      L.sealed = false;
      ts.wardStats.sealsBroken++;
      addFloat(tx, bH * 0.3, '🔒 SEAL BROKEN', '#ffd75a', 15);
      VFX.wardUnravel(tx, '#ffd75a');
      if (WARD_RULES.sealBlocks || !(tier >= ELEM_DISPEL_ALL_TIER)) return; // (curses hitting a ward pass no tier)
      power -= soak;
      if (power <= 0) return;
    }
    const match = L.type === opposedElem(elem),
      mult =
        (match ? (WARD_RULES.dispelMatch ?? 2) : 1) *
        (layersOfKind(ts, 'magic') > 1 && WARD_RULES.stackDispel !== false ? (WARD_RULES.stackTake ?? 1) : 1); // a dispel of the ward's opposite element counts extra; a stack resists
    const dmg = power * mult,
      had = L.hp;
    L.hp = had - dmg;
    addFloat(
      tx,
      bH * 0.3,
      '✦ −' + Math.min(dmg, had) + ' ward' + (match ? ' (opposed!)' : ''),
      '#ffaaff',
      14
    );
    if (L.hp > 0) {
      VFX.wardUnravel(tx, col);
      return;
    }
    dropLayer(ts, li, tx, true);
    if (!through) return;
    power = Math.floor((dmg - had) / mult); // what's left, back in plain power
  }
  if (through && power > 0 && stack > 1 && WARD_RULES.dispelStrips) {
    const buffs = buffsOf(ts);
    if (buffs.length) removeEffects(tgt, buffs, '✦ Dispelled');
  }
}

// Vanish is a seal: a dispel at a Vanished wizard only strips the Vanish.
// Vanish also turns curses aside: a curse aimed at a Vanished wizard finds nothing (VANISH_STOPS_CURSES).
// Minion strikes are strikes (MINION_STRIKES_ARE_STRIKES): Vanish, dodge, Foresight, resist and vuln apply.
let VANISH_TAKES_DISPEL = true,
  VANISH_STOPS_CURSES = true,
  MINION_STRIKES_ARE_STRIKES = true;

function elemDispelHit(tgt, elem, power, tier) {
  const ts = gs[tgt],
    tx = seatX(tgt);
  ts.thornsCut = gs.round;
  // Warding (Eldrin's Ward) takes the dispel in place of the ward and every other buff
  const warding = effectsOf(ts, 'warding');
  if (warding.length) {
    VFX.dispelHit(tx);
    removeEffects(tgt, warding, '✦ Ward takes the dispel');
    return;
  }
  // Vanish works like a seal: it takes the whole dispel (Greater too), and the ward and other buffs behind
  // it are untouched. Losing it costs little: he'd have given it up to strike soon enough.
  const veil = VANISH_TAKES_DISPEL && effectsOf(ts, 'absorbNext').filter(e => e.keep);
  if (veil && veil.length) {
    VFX.dispelHit(tx);
    removeEffects(tgt, veil, veil[0].id === 'hide' ? '✦ Found!' : '✦ Vanish takes the dispel');
    return;
  }
  if (hasWardOfKind(ts, 'magic')) {
    elemWardDispel(tgt, elem, power, tier);
    return;
  }
  VFX.dispelHit(tx);
  const buffs = buffsOf(ts);
  if (!buffs.length) {
    addFloat(tx, bH * 0.3, '✦ Nothing to dispel', '#ffaaff', 12);
    return;
  }
  removeEffects(tgt, tier >= ELEM_DISPEL_ALL_TIER ? buffs : [buffs[buffs.length - 1]], '✦ Dispelled');
}

function wardKind(type) {
  return 'magic';
} // every ward stops magic only; blows are soaked by a skin spell (Steelhide) or turned by a Guard

// The outermost ward layer of this kind: -1 for the outer layer, an index into wardInner, or null
function wardLayerOfKind(st, kind) {
  if (!hasWard(st)) return null;
  if (wardKind(st.shieldType) === kind) return -1;
  for (let i = (st.wardInner || []).length - 1; i >= 0; i--)
    if (wardKind(st.wardInner[i].type) === kind) return i;
  return null;
}

function hasWardOfKind(st, kind) {
  return wardLayerOfKind(st, kind) != null;
}

function layersOfKind(st, kind) {
  return hasWard(st)
    ? [st.shieldType].concat((st.wardInner || []).map(l => l.type)).filter(t => wardKind(t) === kind).length
    : 0;
}

// HP of the outermost layer of a kind (0 if none)
function wardHpOfKind(st, kind) {
  const li = wardLayerOfKind(st, kind);
  return li == null ? 0 : li < 0 ? st.shieldHp : st.wardInner[li].hp;
}

// One layer as an object with hp / type / sealed (li: -1 for the outer layer, else an index into wardInner)
function layerAt(st, li) {
  if (li >= 0) return st.wardInner[li];
  return {
    type: st.shieldType,
    get hp() {
      return st.shieldHp;
    },
    set hp(v) {
      st.shieldHp = v;
    },
    get sealed() {
      return st.wardSealed;
    },
    set sealed(v) {
      st.wardSealed = v;
    }
  };
}

// Takes one layer off (the outer one through breakWard, so the next steps out)
function dropLayer(st, li, x, unravel) {
  if (li < 0) {
    breakWard(st, x, unravel);
    return;
  }
  const l = st.wardInner.splice(li, 1)[0],
    el = elemById(l.type);
  addFloat(
    x,
    bH * 0.2,
    '🛡 ' + el.icon + ' ' + el.name + (unravel ? ' UNRAVELLED!' : ' SHATTERED!'),
    el.col,
    15
  );
  (unravel ? VFX.wardUnravelled : VFX.wardShatter)(x, el.col);
}
