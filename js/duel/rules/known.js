// What a made wizard has learnt so far (Explore's University Year).

// ── What a made wizard knows (Explore's University Year, docs/world-design.md) ──
// A seat's cfg.known = {elems, cats, rings, glyphs, skin}; no `known` (every roster wizard, every
// fighter) knows everything. An element's sector needs its category, the element and its four glyphs
// (a dispel needs Dispel's own four too); rings above `rings` can't be picked; Steelhide needs `skin`.
// Glyphs are indices into MG_SYMS. Banned elements stay banned whatever you know. A companion's known also has
// `sigs` (the signatures it has learnt; exploreWizardCfg drops the rest) and `cleanse` (false: not learnt).
const GLYPH_SETS = {
  fire: [0, 1, 8, 4],
  lightning: [3, 2, 9, 7],
  ice: [10, 11, 6, 5],
  arcane: [4, 5, 3, 10],
  earth: [1, 2, 3, 8],
  dark: [6, 9, 2, 4],
  air: [1, 0, 7, 11],
  water: [2, 5, 4, 11],
  dispel: [5, 8, 2, 10]
};

function knownOf(who) {
  return seatCfg(who).known || null;
}

function knowsGlyphs(k, set) {
  return set.every(g => (k.glyphs || []).includes(g));
}

function catUnlearnt(who, cat) {
  const k = knownOf(who);
  return !!k && !(k.cats || []).includes(cat);
}

function ringUnlearnt(who, tier) {
  const k = knownOf(who);
  return !!k && tier > (k.rings || 1);
}

function elemUnlearnt(who, elem, cat) {
  const k = knownOf(who);
  if (!k) return false;
  if (cat && !(k.cats || []).includes(cat)) return true;
  if (!(k.elems || []).includes(elem) || !knowsGlyphs(k, GLYPH_SETS[elem] || [])) return true;
  return cat === 'dispel' && !knowsGlyphs(k, GLYPH_SETS.dispel);
}

// Cleanse Self: Dispel's category and its glyphs, at a ring you know
function cleanseUnlearnt(who, tier) {
  const k = knownOf(who);
  return (
    !!k &&
    (k.cleanse === false ||
      catUnlearnt(who, 'dispel') ||
      !knowsGlyphs(k, GLYPH_SETS.dispel) ||
      ringUnlearnt(who, tier))
  );
}

// the minigame keyboards blank glyphs the caster hasn't learnt (only hard mode shows non-spell glyphs at all)
function mgKnows(ai) {
  const k = mgKnownOverride !== undefined ? mgKnownOverride : gs && gs.turnPlayer && knownOf(gs.turnPlayer);
  return !k || (k.glyphs || []).includes(ai);
}

// what the wheel says about a sector you haven't learnt
function unlearntWhy(who, cat, elem) {
  const k = knownOf(who);
  if (!k) return '';
  if (!(k.cats || []).includes(cat))
    return { damage: 'Strikes', protect: 'Wards', dispel: 'Dispels' }[cat] + ' not learnt yet';
  if (!knowsGlyphs(k, GLYPH_SETS[elem] || [])) return 'Glyphs not learnt yet (the Library)';
  if (!(k.elems || []).includes(elem)) return 'Not learnt yet (a lecture and a practical)';
  return "Dispel's glyphs not learnt yet (the Library)";
}
