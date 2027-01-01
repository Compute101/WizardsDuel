// From a tap on the wheel to a cast: the right minigame, then the pick.

function castSkin() {
  const who = gs.turnPlayer,
    sk = skinOf(who);
  if (!canSkin(who)) return;
  // A skin is cast with the outer ring's ritual (4 pairs), so it isn't a sure thing
  const spell = { name: sk.name, icon: sk.icon, element: 'earth', col: sk.col, tier: SKIN_MG_TIER };
  gs.busy = true;
  const done = ok =>
    chooseTarget(who, { type: 'el', cat: 'protect', skin: true, elem: 'earth', tier: 1, ok });
  if (ledCast(who, SKIN_MG_TIER, done, true, { mk: 'skin' })) return;
  if (kidCast()) done(true);
  else launchBuffTileMatch(spell, 'stoneskin', who, done);
}

function castAction(cat) {
  const who = gs.turnPlayer;
  if (catLocked(who, cat)) return;
  chooseTarget(who, { type: 'el', cat, act: ACTIONS[cat].id, ok: true });
}

function castElemental(cat, elemId, tier, self) {
  const who = gs.turnPlayer;
  const slot = self ? null : slotAt(who, cat, elemId);
  if (slot && slot.kind === 'skin') return castSkin();
  if (slot && slot.kind === 'cleanse') return castElemental(cat, elemId, tier, true);
  if (slot && slot.kind === 'seal') return castElemental('protect', elemId, 1, true);
  const sp = slot && slot.sp;
  if (sp) {
    castSignature(sp.id, tier);
    return;
  }
  const seal = self && cat === 'protect';
  if (
    seal
      ? !canSeal(who)
      : self
        ? !canCleanse(who, tier)
        : elemCost(who, cat, tier) > gs[who].mana ||
          catLocked(who, cat) ||
          elemForbidden(who, elemId, cat) ||
          ringUnlearnt(who, tier)
  )
    return;
  const el = elemById(elemId);
  const spell = {
    name: describeElemAction({ cat, elem: elemId, tier, self }).name,
    icon: el.icon,
    element: elemId,
    col: el.col,
    tier,
    glyphs: cat === 'damage' ? ELEM_GLYPHS[elemId] : undefined
  };
  const commit = ok => chooseTarget(who, { type: 'el', cat, elem: elemId, tier: mgTakeTier(tier), self, ok });
  gs.busy = true;
  const info = self ? (cat === 'dispel' ? { mk: 'cleanse' } : {}) : { elem: elemId, mk: 'elem:' + elemId };
  if (ledCast(who, tier, commit, false, info)) return;
  if (kidCast()) commit(true);
  else if (cat === 'protect') launchBuffTileMatch(spell, ELEM_WARD_THEME[elemId], who, ok => commit(ok));
  else if (cat === 'dispel') launchDispelPattern(spell, commit);
  else ELEM_MINIGAME[elemId](spell, commit);
}

function castSignature(id, tier) {
  const who = gs.turnPlayer,
    sp = sigById(who, id);
  if (!sp || sigBlocked(who, sp, tier) || catLocked(who, sp.el.cat)) return;
  const el = sp.el,
    elemId = el.elem || 'arcane',
    e = elemById(elemId);
  const spell = {
    name: ELEM_TIER_NAMES[tier - 1] + sigName(sp),
    icon: sigIcon(sp),
    element: elemId,
    col: e.col,
    tier,
    glyphs: el.kind === 'strike' || el.kind === 'tide' ? ELEM_GLYPHS[elemId] : undefined
  };
  const cast = call => {
    const commit = ok =>
      chooseTarget(
        who,
        Object.assign(
          { type: 'el', cat: el.cat, elem: elemId, tier: mgTakeTier(tier), sig: id, ok },
          call ? { call } : {}
        )
      );
    if (ledCast(who, tier, commit, false, { elem: elemId, mk: 'sig:' + id })) return;
    if (kidCast()) commit(true);
    else if (el.kind === 'tide')
      ELEM_MINIGAME.water(spell, commit); // Clemency's Tide: the Tide of Runes
    else if (el.cat === 'dispel') launchDispelPattern(spell, commit);
    else if (el.kind === 'strike') ELEM_MINIGAME[elemId](spell, commit);
    else launchBuffTileMatch(spell, ELEM_WARD_THEME[elemId], who, ok => commit(ok));
  };
  gs.busy = true;
  if (el.effect && el.effect.type === 'enthral') showCallPicker(cast);
  else cast();
}
