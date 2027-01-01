// The AI's plans beside spells: fortress wards, skins, Actions, minions, and facing a band.

// The fortress ward style (characters.json aiWard:"fortress"): seal an unsealed ward, and over a sealed one
// raise a ward of a new element, so the stack becomes a Bulwark (WARD_RULES.stackTake). In head-to-head
// sims it beat the stock AI by about 6–10 points for most wizards (tools/layer_strats.js, "fortress").
const AI_FORTRESS = { seal: 0.7, layer: 0.7, minHp: 15 };

// How much of a foe's damage is physical (0–0.9): Physical strikes, physical signature strikes, and
// minions or blades that strike every round. Steers the AI's choice of a Physical or magic ward.
function physThreat(f) {
  const st = gs[f];
  if (isFighter(f)) return 0.9; // a fighter is all blows
  let t = 0.05 + physOf(f).atk / 40; // everyone can Attack; brutes hit harder
  // Only blows that are coming: a physical strike card, and minions already on the table (not ones the foe
  // could summon: a skin has upkeep, so raising it early only pays for nothing)
  if (seatCfg(f).spells.some(sp => sp.el.kind === 'strike' && strikeKind(sp.el) === 'physical')) t += 0.2;
  t += 0.15 * effectsOf(st, 'minion').filter(m => m.dmg).length;
  return Math.min(0.9, t);
}

// Which kind of ward I should raise next: the kind my stack lacks, weighted by the foe's threat
function aiWantWardKind(who, foe) {
  const me = gs[who],
    pt = physThreat(foe);
  const hasP = hasWardOfKind(me, 'physical'),
    hasM = hasWardOfKind(me, 'magic');
  if (hasM && !hasP) return pt > 0.15 ? 'physical' : 'magic';
  if (hasP && !hasM) return 'magic';
  return _rng() < pt ? 'physical' : 'magic';
}

function aiFortress(who, smart) {
  const me = gs[who];
  if (seatCfg(who).aiWard !== 'fortress' || !hasWard(me) || catLocked(who, 'protect')) return null;
  // Cursed with something worth a Cleanse: let the usual logic weigh cleansing first
  if (cleansableCurses(me).length && me.mana >= elemCost(who, 'dispel', 1) && _rng() < 0.6) return null;
  const rate = smart ? 1 : 0.5,
    ok = _rng() < (smart ? 0.9 : 0.78);
  if (!me.wardSealed && me.shieldHp >= AI_FORTRESS.minHp && canSeal(who) && _rng() < AI_FORTRESS.seal * rate)
    return { type: 'el', cat: 'protect', elem: me.shieldType, tier: 1, self: true, target: who, ok };
  if (!me.wardSealed || wardLayers(me) >= WARD_RULES.layers || _rng() >= AI_FORTRESS.layer * rate)
    return null;
  const opp = gs[aiPickTarget(who)];
  let els = ELEMENTS.map(e => e.id).filter(e => e !== me.shieldType && plainOk(who, 'protect', e, 2));
  if (!els.length) return null;
  const kindEls = els.filter(e => wardKind(e) === aiWantWardKind(who, aiPickTarget(who)));
  if (kindEls.length) els = kindEls;
  const safe = els.filter(e => foesCantCast(who, opposedElem(e))),
    off = els.filter(e => opposedElem(e) !== opp.lastElem);
  els = safe.length ? safe : off.length ? off : els;
  const elem = els[Math.floor(_rng() * els.length)];
  let tier = 3;
  while (tier > 2 && !sectorOk(who, 'protect', elem, tier)) tier--;
  return { type: 'el', cat: 'protect', elem, tier, self: false, target: foesOf(who)[0], ok };
}

// The free Actions (Attack / Guard / Grapple), and Steelhide: an Action (or skin) for this category, or
// null to cast instead. Picks are simultaneous, so the AI reads the foe's last pick (lastPick, set in
// payForAction): it Guards a habitual attacker, Grapples a habitual guard, and Attacks a ward with no skin.
// Most wizards are poor fighters (atk 3–4), so these stay a sideline next to magic.
const AI_ACTIONS = {
  attackBase: 0.08,
  attackOpen: 0.25,
  guardBase: 0.04,
  guardRead: 0.45,
  guardBroke: 0.3,
  grappleBase: 0.03,
  grappleRead: 0.5,
  skinThreat: 0.35,
  skinCast: 0.6,
  skinWeight: 0.5,
  skinAlly: 0.35 // team games: how often it puts a shareable skin on an ally who needs one
};

// Team games: an ally to put my Steelhide or Oakhide on (unskinned, blows coming), or null. Oakhide goes on
// anyone who lacks one; Steelhide only if mine isn't up anywhere and they're clearly worse off than me.
function aiSkinAlly(who, smart) {
  const me = gs[who],
    sk = skinOf(who),
    mine = skinsCastBy(who);
  if (sk.share === 'self' || !canSkin(who) || _rng() >= AI_ACTIONS.skinAlly * (smart ? 1 : 0.5)) return null;
  if (me.mana < sk.cost + (mine.length + 1) * SKIN_UPKEEP) return null; // keep the upkeep payable
  if (sk.share === 'one' && mine.length) return null;
  const threat = Math.max(0, ...foesOf(who).map(physThreat));
  if (threat < AI_ACTIONS.skinThreat) return null;
  const frac = w => gs[w].hp / gs[w].maxHp;
  const mate = alliesOf(who)
    .filter(a => !skinOn(gs[a]) && !inGate(a) && (sk.share === 'many' || frac(a) < frac(who) - 0.15))
    .sort((a, b) => frac(a) - frac(b))[0];
  return mate || null;
}

// My Steelhide is on an ally: casting it on myself would take it off them
function skinLent(who) {
  return skinOf(who).share === 'one' && skinsCastBy(who).some(s => s.w !== who);
}

// a brawler (`aiBrawler`: Gilden's forge mage): Attacks this often, more with forge-fists lit; skins up this often
const AI_BRAWLER = { attack: 0.55, attackForged: 0.85, skin: 0.75, damageW: 0.6, protectW: 0.4 };

function aiPhysAction(who, cat, tgt, smart) {
  const me = gs[who],
    opp = gs[tgt],
    last = opp.lastPick || {},
    act = c => ({ type: 'el', cat: c, act: ACTIONS[c].id, target: tgt, ok: true });
  const foeBroke = opp.mana < elemCost(tgt, 'damage', 1); // can only fight physically this round
  const brawler = !!seatCfg(who).aiBrawler; // a warrior wizard: Attacks most rounds, skins up, wards the magic
  if (cat === 'damage') {
    // Vanished: an Attack would reveal me; a Vanished foe: it would only miss
    if (effectsOf(me, 'absorbNext').some(e => e.keep) || effectsOf(opp, 'absorbNext').some(e => e.keep))
      return null;
    if (me.mana < elemCost(who, 'damage', 1)) return act('damage'); // nothing else to throw
    if (brawler) {
      let b = effectsOf(me, 'forgefist').length ? AI_BRAWLER.attackForged : AI_BRAWLER.attack;
      if (last.act === 'guard') b *= 0.5;
      return _rng() < b ? act('damage') : null;
    }
    let p = AI_ACTIONS.attackBase;
    if (hasWard(opp) && !skinOn(opp)) p += AI_ACTIONS.attackOpen; // a ward doesn't stop blows
    if (skinOn(opp)) p *= 0.5;
    p *= 1 - Math.min(0.9, armourAgainst(tgt, who) / physOf(who).atk); // armour turns most of a wizard's blow
    if (last.act === 'guard') p *= 0.3;
    if (last.act === 'grapple') p += 0.2;
    if (!smart) p *= 0.6;
    return _rng() < p ? act('damage') : null;
  }
  if (cat === 'protect') {
    const sk = skinOf(who),
      on = skinOn(me);
    // a brawler keeps his skin up whatever's coming, and lights his fists before anything else
    if (brawler && canSkin(who) && (!on || on.hp < sk.soak * 0.4) && _rng() < AI_BRAWLER.skin)
      return {
        type: 'el',
        cat: 'protect',
        skin: true,
        elem: 'earth',
        tier: 1,
        target: tgt,
        ok: _rng() < 0.9
      };
    // the wheel: his forge-fists buff, or a ward; with nothing there he can afford, a Guard as for anyone
    if (brawler && ELEMENTS.some(e => sectorOk(who, 'protect', e.id, 1))) return null;
    const mate = alliesOf(who).length ? aiSkinAlly(who, smart) : null;
    if (mate)
      return {
        type: 'el',
        cat: 'protect',
        skin: true,
        ally: mate,
        elem: 'earth',
        tier: 1,
        target: tgt,
        ok: _rng() < (smart ? 0.9 : 0.78)
      };
    if (
      canSkin(who) &&
      !skinLent(who) &&
      (!on || on.hp < sk.soak * 0.3) &&
      physThreat(tgt) >= AI_ACTIONS.skinThreat &&
      _rng() < (smart ? AI_ACTIONS.skinCast : AI_ACTIONS.skinCast * 0.5)
    )
      return {
        type: 'el',
        cat: 'protect',
        skin: true,
        elem: 'earth',
        tier: 1,
        target: tgt,
        ok: _rng() < (smart ? 0.9 : 0.78)
      };
    let p = AI_ACTIONS.guardBase;
    if (last.act === 'attack') p += AI_ACTIONS.guardRead;
    if (foeBroke) p += AI_ACTIONS.guardBroke;
    if (!smart) p *= 0.5;
    if (me.mana < elemCost(who, 'protect', 1) && !canSeal(who) && !canSkin(who)) p = Math.max(p, 0.5);
    return _rng() < p ? act('protect') : null;
  }
  if (cat === 'dispel') {
    let p = AI_ACTIONS.grappleBase;
    if (last.act === 'guard') p += AI_ACTIONS.grappleRead;
    if (me.mana < elemCost(who, 'dispel', 1)) p = Math.max(p, 0.4);
    if (!smart) p *= 0.6;
    return _rng() < p ? act('dispel') : null;
  }
  return null;
}

// Encounters (every foe a fighter): Steelhide when it's down or worn; a Guard when a swordsman (not an
// archer: arrows slip past) Attacked me last round; else null, and the wheel offers a signature
// bladeWard / bladeWardHp: against a runed blade, ward up (weight) while the magic ward is under that much HP
const AI_ENCOUNTER = { skin: 1.4, protect: 0.35, guardRead: 0.6, bladeWard: 0.3, bladeWardHp: 12 };

// Foes whose blows carry magic only a ward stops (a Stillmark captain's runed blade)
function bladeFoes(who) {
  return foesOf(who).filter(f => !gs[f].out && gearOf(f) && gearOf(f).blade);
}

// Against a runed blade a magic ward is worth having, even in a fight that's all blows
function aiBladeWard(who, ok) {
  const blades = bladeFoes(who);
  if (!blades.length || wardHpOfKind(gs[who], 'magic') >= AI_ENCOUNTER.bladeWardHp) return null;
  const bad = blades.map(f => opposedElem(gearOf(f).blade.elem || 'arcane'));
  const els = ELEMENTS.map(e => e.id).filter(
    e => wardKind(e) === 'magic' && !bad.includes(e) && plainOk(who, 'protect', e, 1)
  );
  if (!els.length) return null;
  const elem = els.includes(gs[who].shieldType) ? gs[who].shieldType : els[Math.floor(_rng() * els.length)];
  const tier = sectorOk(who, 'protect', elem, 2) ? 2 : 1;
  return { type: 'el', cat: 'protect', elem, tier, self: false, target: foesOf(who)[0], ok };
}

function aiEncounterProtect(who, tgt, ok) {
  const me = gs[who];
  if (canSkin(who) && skinWorn(who, 0.5))
    return { type: 'el', cat: 'protect', skin: true, elem: 'earth', tier: 1, target: tgt, ok };
  const melee = foesOf(who).filter(
    f =>
      traitOf(f) !== 'ranged' &&
      (gs[f].lastPick || {}).act === 'attack' &&
      (gs[f].lastPick || {}).target === who
  );
  if (melee.length && _rng() < AI_ENCOUNTER.guardRead)
    return { type: 'el', cat: 'protect', act: 'guard', target: tgt, ok: true };
  return aiBladeWard(who, ok);
}

// Bodies guard when their master is hurt or about to be hit hard, and in a gang; a totem only guards.
// Team games: guard the ally the foes went for when they're worse off. AI_MINIONS tunes it.
const AI_MINIONS = { guardBase: 0.25, guardHurt: 0.4, guardThreat: 0.25, targetKill: 0.6 };

function aiSetStance(who) {
  const me = gs[who],
    bodies = bodiesOf(me);
  if (!bodies.length) return;
  if (!bodies.some(m => m.dmg)) {
    me.minionStance = { mode: 'guard', ward: who };
    return;
  }
  const smart = aiDifficulty === 'normal';
  let p = AI_MINIONS.guardBase;
  if (me.hp < me.maxHp * 0.45) p += AI_MINIONS.guardHurt;
  if (foesOf(who).some(f => gs[f].mana >= elemCost(f, 'damage', 3))) p += AI_MINIONS.guardThreat;
  if (!smart) p = 0.5;
  const mate = alliesOf(who)
    .filter(a => !gs[a].out)
    .sort((a, b) => gs[a].hp / gs[a].maxHp - gs[b].hp / gs[b].maxHp)[0];
  const ward = mate && gs[mate].hp / gs[mate].maxHp < me.hp / me.maxHp - 0.25 && _rng() < 0.6 ? mate : who;
  me.minionStance = _rng() < p ? { mode: 'guard', ward } : { mode: 'attack' };
}

// Aim a strike at a foe's attacking body when the hit would kill it
function aiMaybeTargetMinion(who, a) {
  if (
    !a ||
    a.target == null ||
    !canTargetMinion(who, a) ||
    hitsAllFoes(who, a) ||
    _rng() > AI_MINIONS.targetKill
  )
    return a;
  const owner = a.target;
  if (stanceOf(owner).mode !== 'attack') return a; // a guarding body takes the hit anyway
  const sp = a.sig ? sigById(who, a.sig) : null,
    dmg = minionStrikePower(who, a, sp).dmg;
  const prey = bodiesOf(gs[owner])
    .filter(m => m.dmg && m.hp <= dmg)
    .sort((x, y) => y.dmg - x.dmg)[0];
  if (prey) a.minion = prey.uid;
  return a;
}
