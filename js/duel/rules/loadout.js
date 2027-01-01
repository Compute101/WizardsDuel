// Loadouts: what fills each sector of a wizard's wheels, and whether it can be cast.

// ── Loadouts (the spell book): every ability takes a sector of its own wheel, in place of that
// element's plain spell. A signature spell keeps its own element (its ward, opposite, minigame and
// look); only where it sits changes. The hide (Steelhide or the wizard's own skin) takes a Protection
// sector and Cleanse Self a Dispel one. A roster wizard's default is `loadout` in characters.json
// (ability id / 'skin' / 'cleanse' → element); a player's own layout, set in the spell book outside
// battle, is kept per profile and wizard (localStorage SPELLBOOK_KEY). The AI always uses the default.
// Banned elements never take an ability.
// Common abilities: every wizard has these as well as their own, each taking a sector of its wheel like any
// ability (id → wheel). More can be added here; give each a sector look in slotLook and a cast in castElemental.
const COMMON_ABILITIES = { skin: 'protect', cleanse: 'dispel' };
const SPELLBOOK_KEY = 'wd-spellbook';

function loadoutItems(cfg) {
  // a companion (known.sigs, docs/companion-growth-design.md) has no sector for a common ability it hasn't
  // learnt; the hero's unlearnt hide and Cleanse still take theirs, ready for when it does
  const k = cfg.known,
    lacks = id => !!(k && k.sigs) && !(id === 'skin' ? k.skin : k.cleanse);
  return (cfg.spells || [])
    .filter(s => s.el)
    .map(s => ({ id: s.id, cat: s.el.cat, home: s.el.spare ? undefined : s.el.elem, sp: s }))
    .concat(
      Object.entries(COMMON_ABILITIES)
        .filter(([id]) => !lacks(id))
        .map(([id, cat]) => ({ id, cat }))
    );
}

// Where each item sits: the player's layout, then the default, then the spell's own element, then a
// spare sector (one the wizard hasn't learnt, else one opposite its own elements, else the last free)
function resolveLoadout(cfg, over) {
  const ban = cfg.forbidden || [],
    items = loadoutItems(cfg),
    out = {},
    taken = {};
  const free = (cat, e) => !!e && ELEMENTS.some(x => x.id === e) && !ban.includes(e) && !taken[cat + ':' + e];
  const put = (it, e) => {
    out[it.id] = e;
    taken[it.cat + ':' + e] = true;
  };
  [over || {}, cfg.loadout || {}].forEach(src =>
    items.forEach(it => {
      if (!(it.id in out) && free(it.cat, src[it.id])) put(it, src[it.id]);
    })
  );
  items.forEach(it => {
    if (!(it.id in out) && it.home && free(it.cat, it.home)) put(it, it.home);
  });
  const homes = items.filter(it => it.home).map(it => it.home),
    known = cfg.known;
  const rank = e =>
    (known && !(known.elems || []).includes(e) ? 0 : 2) +
    (homes.some(h => ELEMENTS[(ELEMENTS.findIndex(x => x.id === h) + 4) % 8].id === e) ? 0 : 1);
  items.forEach(it => {
    if (it.id in out) return;
    const spare = ELEMENTS.map(x => x.id)
      .reverse()
      .filter(e => free(it.cat, e) && !homes.includes(e))
      .sort((a, b) => rank(a) - rank(b));
    const e = spare[0] || ELEMENTS.map(x => x.id).find(e => free(it.cat, e));
    if (e) put(it, e);
  });
  return out;
}

function spellbookAll() {
  try {
    return JSON.parse(localStorage.getItem(SPELLBOOK_KEY)) || {};
  } catch (e) {
    return {};
  }
}

// Whose spell book a layout is kept under: a profile id, or 'guest' with none
function spellbookOwner(profileId) {
  return profileId || 'guest';
}

function spellbookGet(owner, key) {
  const all = spellbookAll();
  return (all[owner] && all[owner][key]) || null;
}

function spellbookSet(owner, key, lo) {
  const all = spellbookAll();
  all[owner] = all[owner] || {};
  if (lo) all[owner][key] = lo;
  else delete all[owner][key];
  try {
    localStorage.setItem(SPELLBOOK_KEY, JSON.stringify(all));
  } catch (e) {}
}

// The layout a seat plays with: a person's own (from their spell book), the AI's default
function spellbookFor(who) {
  if (simMode) return null;
  const own = seatCfg(who).book; // Explore's own wizard keeps its layout in its save (set by js/explore.js)
  if (own !== undefined) return own;
  let human = false;
  try {
    human = isHumanSeat(who);
  } catch (e) {}
  if (!human) return null;
  let id = null;
  if (typeof Profiles !== 'undefined') {
    id = Profiles.seats[who] || null;
    if (!id && who === 'p1' && Profiles.active()) id = Profiles.active().id;
  }
  return spellbookGet(spellbookOwner(id), seatKey(who));
}

function loadoutOf(who) {
  const st = gs && gs[who];
  if (st && st._loadout) return st._loadout;
  const lo = resolveLoadout(seatCfg(who), spellbookFor(who));
  if (st) st._loadout = lo;
  return lo;
}

function slotOf(who, id) {
  return loadoutOf(who)[id] || null;
}

// The character's signature spell occupying this sector of the category's wheel, if any
function sigAt(who, cat, elem) {
  const lo = loadoutOf(who);
  return sigSpells(who, cat).find(sp => lo[sp.id] === elem) || null;
}

// Seal Ward has no sector of its own: while your outer ward is unsealed, the sector that would cast
// that ward again (its element's plain sector, else the signature that raised it) seals it instead
function sealSlot(who) {
  const st = gs[who];
  if (!st || !sealTargetable(who) || st.wardSealed) return null;
  const e = st.shieldType,
    lo = loadoutOf(who);
  const booted = !!sigAt(who, 'protect', e) || lo.skin === e;
  if (!booted && !(seatCfg(who).forbidden || []).includes(e)) return e;
  return st.wardSig && lo[st.wardSig] ? lo[st.wardSig] : null;
}

// What fills a sector other than its element's plain spell: {kind:'sig', sp} / 'skin' / 'cleanse' / 'seal'
function slotAt(who, cat, elem) {
  if (cat === 'protect' && sealSlot(who) === elem) return { kind: 'seal' };
  const sp = sigAt(who, cat, elem);
  if (sp) return { kind: 'sig', sp };
  const lo = loadoutOf(who);
  if (cat === 'protect' && lo.skin === elem) return { kind: 'skin' };
  if (cat === 'dispel' && lo.cleanse === elem) return { kind: 'cleanse' };
  return null;
}

// The element's own plain spell can be cast from this sector (nothing else sits there)
function plainOk(who, cat, elem, tier) {
  return !slotAt(who, cat, elem) && sectorOk(who, cat, elem, tier);
}

function canCleanse(who, tier) {
  return (
    !!slotOf(who, 'cleanse') &&
    !catLocked(who, 'dispel') &&
    !cleanseUnlearnt(who, tier) &&
    elemCost(who, 'dispel', tier) <= gs[who].mana
  );
}

function sigCost(who, sp, tier) {
  return hasFreeSpell(who) ? 0 : Math.max(0, sigAtTier(sp, tier).cost + spellbindExtra(who, sp.el.cat));
}

function sectorOk(who, cat, elem, tier) {
  const slot = slotAt(who, cat, elem);
  if (slot && slot.kind === 'seal') return canSeal(who);
  if (slot && slot.kind === 'skin') return canSkin(who); // one strength: every ring casts the same hide
  if (slot && slot.kind === 'cleanse') return canCleanse(who, tier);
  const sp = slot && slot.sp;
  // a signature it knows is castable wherever it sits, even in a sector whose plain element it hasn't learnt
  // (Durin's Bedrock sits in Water); a banned sector never holds one
  if (
    (sp ? (seatCfg(who).forbidden || []).includes(elem) : elemForbidden(who, elem, cat)) ||
    ringUnlearnt(who, tier)
  )
    return false;
  return sp ? !sigBlocked(who, sp, tier) : elemCost(who, cat, tier, elem) <= gs[who].mana;
}

// Why a signature spell can't be cast at this ring right now ('' = it can)
function sigBlocked(who, sp, tier) {
  const st = gs[who],
    el = sigAtTier(sp, tier);
  if (sigCost(who, sp, tier) > st.mana) return 'Not enough mana';
  if (el.oncePerDuel && st.usedSig[sp.id]) return 'Once per duel';
  if (el.requires === 'blades' && countMinions(st, 'blade') === 0) return 'Needs a blade';
  if (el.requires === 'skeletons' && countMinions(st, 'skeleton') === 0) return 'Needs a skeleton';
  if (
    el.kind === 'buff' &&
    el.effect.type === 'minion' &&
    countMinions(st, el.effect.minion) >= el.effect.max
  )
    return 'Maximum reached';
  if (el.hpCost && st.hp <= el.hpCost) return 'Not enough HP';
  if (el.effect && el.effect.type === 'gate' && st.lastGateRound === gs.round - 1)
    return 'Not two rounds running';
  return '';
}

function elemCanPick(who, cat) {
  if (catLocked(who, cat)) return false;
  if (ACTIONS[cat]) return true; // the free Action in the wheel's centre
  return ELEMENTS.some(e => sectorOk(who, cat, e.id, 1)); // Seal, the hide and Cleanse have sectors too
}
