// Signature spells and what a cast costs at each ring.

// ── Signature spells: each character spell with an `el` block in characters.json ──
// el.cat (damage/protect/dispel) sets the wheel it is listed under, its resolution stage, and
// which locks/spellbinds affect it. el.kind: strike | ward | buff (enchantment on self) |
// curse (enchantment on the foe) | instant.
function sigSpells(who, cat) {
  return (seatCfg(who).spells || []).filter(s => s.el && (!cat || s.el.cat === cat));
}

function sigById(who, id) {
  return (seatCfg(who).spells || []).find(s => s.id === id && s.el);
}

function sigName(sp) {
  return sp.el.name || sp.name;
}

function sigIcon(sp) {
  return sp.el.icon || sp.icon;
}

// Enthral: the caster secretly calls the foe's next category. Call it right and that spell is lost,
// its mana going to the caster (up to the spell's steal). The call stays hidden until it plays out.
const ENTHRAL_CALLS = ['damage', 'protect', 'dispel'];

// Spellbind binds the category a wizard has cast most this duel; ties go to Damage
function mostUsedCat(st) {
  return ENTHRAL_CALLS.reduce((a, c) => ((st.catCounts[c] || 0) > (st.catCounts[a] || 0) ? c : a), 'damage');
}

function spellbindExtra(who, cat) {
  return effectsOf(gs[who], 'spellbind')
    .filter(e => e.cat === cat)
    .reduce((a, e) => a + e.extra, 0);
}

// A Phase Shift that caught two or more spells makes the phaser's next pick free, at any ring
function hasFreeSpell(who) {
  return !!(gs && gs[who] && gs[who].freeSpellRound === gs.round);
}

function isLayerCast(who, elem) {
  const st = gs[who];
  return WARD_RULES.layers > 1 && hasWard(st) && st.shieldType !== elem && wardLayers(st) < WARD_RULES.layers;
}

function elemCost(who, cat, tier, elem) {
  if (hasFreeSpell(who)) return 0;
  let mod = cat === 'protect' ? seatCfg(who).shieldCostMod || 0 : 0;
  // A ward of a new element over one already up (a layer) costs WARD_RULES.layerDiscount less
  if (cat === 'protect' && elem && isLayerCast(who, elem)) mod -= WARD_RULES.layerDiscount || 0;
  return Math.max(1, ELEM_CATS[cat].cost[tier - 1] + mod) + spellbindExtra(who, cat);
}

// A signature spell's numbers are written for the middle ring; the inner and outer rings scale them
const SIG_COST_SCALE = [0.6, 1, 1.6],
  SIG_POWER_SCALE = [0.6, 1, 1.5];

function sigAtTier(sp, tier) {
  const s = SIG_POWER_SCALE[tier - 1],
    el = JSON.parse(JSON.stringify(sp.el));
  const n = v => Math.max(1, Math.round(v * s));
  const pct = (v, cap) => Math.min(cap, Math.round(v * s * 100) / 100);
  const mult = v => Math.round((1 + (v - 1) * s) * 100) / 100;
  el.tier = tier;
  // flatCost: one strength whichever ring, like a hide (Thessaly's Siren's Veil)
  if (el.cost > 0 && !el.flatCost) el.cost = Math.max(1, Math.round(el.cost * SIG_COST_SCALE[tier - 1]));
  [
    'power',
    'blast',
    'ward',
    'retaliate',
    'perSkeleton',
    'perBlade',
    'rewind',
    'manaburn',
    'drainNow',
    'hpCost'
  ].forEach(k => {
    if (el[k]) el[k] = n(el[k]);
  });
  if (el.variance) el.variance = el.variance.map(n);
  if (el.pctHp) el.pctHp = pct(el.pctHp, 0.6);
  if (el.dot) el.dot.dmg = n(el.dot.dmg);
  if (el.arc) el.arc.dmg = n(el.arc.dmg);
  if (el.chance != null) el.chance = pct(el.chance, 1);
  const e = el.effect;
  if (e && e.soak && e.elite) {
    e.soak = n(e.soak);
    if (e.dmg) e.dmg = n(e.dmg);
    if (e.heal) e.heal = n(e.heal);
  } // elite (Daveron's graveguard, Gretch's totem): the ring makes each one tougher, not more of them
  else if (e && e.soak) {
    e.raise = Math.max(1, (e.raise || 1) + tier - 2);
  } else if (e) {
    ['perRound', 'retaliate', 'dmg', 'n', 'bonus', 'burn', 'extra', 'steal', 'fire'].forEach(k => {
      if (e[k]) e[k] = n(e[k]);
    });
    if (e.ramp) e.ramp = e.ramp.map(n);
    if (e.pct) e.pct = pct(e.pct, 0.7);
    if (e.mult) e.mult = mult(e.mult);
    if (['absorbNext', 'warding', 'bewitch'].includes(e.type)) e.rounds = Math.max(1, e.rounds + tier - 2);
    if (e.type === 'absorbNext' && !e.keep) e.charges = tier; // Foresight: blocks 1 / 2 / 3 strikes by ring
    if (e.extend && tier === 3) e.extend++; // Ward: the outer ring holds the ward one round longer
    if (e.type === 'control') e.grip = tier; // Control: idle / turns on its side / turns its best spell on them
  }
  for (const x of el.also || []) {
    // a curse's extra effects (Drown's silence) scale by ring too
    if (x.dmg) x.dmg = n(x.dmg);
    if (x.pct) x.pct = pct(x.pct, 0.7);
  }
  const a = el.action;
  if (a) {
    ['amt', 'mana', 'heal'].forEach(k => {
      if (a[k]) a[k] = n(a[k]);
    });
    if (a.mult) a.mult = mult(a.mult);
  }
  return el;
}
