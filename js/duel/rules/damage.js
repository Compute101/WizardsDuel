// Where damage goes: past minions, skins and wards to HP.

// Any seat whose character has a deathlessCost survives a killing blow by paying that much mana
function checkDeathless(who, x, y) {
  const state = gs[who],
    cost = seatCfg(who).deathlessCost;
  if (!cost) return;
  if (state.hp <= 0 && state.mana >= cost) {
    state.mana = Math.max(0, state.mana - cost);
    state.hp = 1;
    state.deathlessSaved = true; // ends an arcane volley's remaining hits
    addFloat(x, y - 30, '💀 DEATHLESS! −' + cost + ' Mana', '#8844cc', 16);
    spawnParts(x, y, '#8844cc', 24);
    spawnParts(x, y, '#ffffff', 10);
    flash('#8844cc');
  }
}

// Unified damage-to-player helper: routes through simulacra redirect then skeletons then Deathless
function dealDmgToPlayer(who, dmg, x, y) {
  if (dmg <= 0) return;
  if (isCalmFoe(who)) return; // a badger to calm takes no harm (badgerHears riles it for trying)
  // Damage in a round is simultaneous, so a knock-out is credited to whoever hurt them most this round
  if (dmgSource && dmgSource !== who) {
    const d = gs.roundDmg || (gs.roundDmg = {}),
      m = d[who] || (d[who] = {});
    m[dmgSource] = (m[dmgSource] || 0) + dmg;
  }
  const up = gs[who].hp > 0;
  gs[who].hp = Math.max(0, gs[who].hp - dmg);
  if (up && gs[who].hp <= 0 && !gs[who].spent && knows(who, 'grit')) {
    Object.assign(gs[who], { hp: 1, spent: true, deathlessSaved: true });
    addFloat(x, y - 30, BASICS.grit.icon + ' Grit!', '#ffd75a', 16);
  }
  checkDeathless(who, x, y);
}

function elemFloatDmg(who, n, icon, col) {
  if (n <= 0) return;
  dealDmgToPlayer(who, n, seatX(who), wizMidY(who));
  addFloat(seatX(who), bH * 0.36, icon + ' −' + n, col, 13);
}

function elemHeal(who, n, icon) {
  const st = gs[who],
    before = st.hp;
  st.hp = Math.min(st.maxHp, st.hp + n);
  if (st.hp > before)
    addFloat(seatX(who), bH * 0.42, '+' + (st.hp - before) + ' ' + (icon || '💚'), '#44ee88', 12);
}

function soakMinions(tgt, dmg, kind) {
  if (dmg <= 0) return dmg;
  const guards = guardingFor(tgt);
  if (!guards.length) return dmg;
  let soaked = 0,
    fell = 0;
  for (const o of guards) {
    const dead = [];
    for (const m of bodiesOf(gs[o])) {
      if (dmg <= 0) break;
      const bark = kind === 'physical' ? barkOf(o, m) : 0;
      const d = Math.min(dmg, Math.floor((m.hp + bark) / MINION_BRACE)); // what this body can stop, braced
      let loss = Math.max(1, Math.ceil(d * MINION_BRACE));
      if (kind === 'physical') loss = barkTakes(o, m, loss);
      m.hp -= loss;
      dmg -= d;
      soaked += d;
      if (m.hp <= 0) dead.push(m);
    }
    if (dead.length) {
      minionsFall(o, dead);
      fell += dead.length;
    }
    if (dmg <= 0) break;
  }
  addFloat(
    seatX(tgt),
    bH * 0.2,
    '🛡 −' + soaked + ' guarded' + (fell ? ' (' + fell + ' fall' + (fell > 1 ? '' : 's') + ')' : ''),
    '#ccccdd',
    12
  );
  return dmg;
}

// Damage that meets the target's skeletons, then its ward. Returns {hp, warded}.
// wear: {blocked,worn}, shared by the hits of one split strike (an arcane volley) so the ward
// wears exactly as it would from one big hit — rounding once, with the 1-point minimum once.
// blast: up to this much of the damage washes around the ward straight to HP (skeletons still soak it)
// Damage is magical or physical. A ward stops only its own kind: a Physical ward stops physical damage,
// every other ward stops magic. Physical damage: Physical strikes (wheel and signature, unless the spell
// has dmgKind:"magic", like Vine Whip), minion hits and blades. Curses, ticks and other strikes are magic.
function strikeKind(o) {
  return o.dmgKind || 'magic';
} // every element is magic; physical blows say so (dmgKind)

// underArmour: it gets under armour (a Grapple, a tick already in the wound), though not through a skin
function elemIncoming(tgt, dmg, elem, icon, col, quiet, wear, strike, blast, kind, underArmour) {
  const ts = gs[tgt],
    tx = seatX(tgt);
  kind = kind || 'magic';
  let warded = false,
    around = 0;
  if (strike && elem === 'air' && ELEM_RIDERS.gust && guardingFor(tgt).length) {
    if (!(wear && wear.gustNoted)) {
      if (wear) wear.gustNoted = true;
      addFloat(tx, bH * 0.2, '💨 Gusts over the screen', '#c8f4ec', 11);
    }
  } else dmg = soakMinions(tgt, dmg, kind);
  if (kind === 'physical') {
    if (!underArmour) dmg = armourTakes(tgt, dmg);
    // Resolute: a blow or a Grapple, not what's already in the wound (a tick: underArmour, and no strike)
    if ((strike || !underArmour) && knows(tgt, 'resolute'))
      dmg = Math.max(Math.min(dmg, ARMOUR_MIN), dmg - BASICS.resolute.soak);
    dmg = soakSkin(tgt, dmg);
  }
  if (blast && hasWardOfKind(ts, kind) && dmg > 0) {
    around = Math.min(blast, dmg);
    dmg -= around;
    addFloat(
      tx,
      bH * 0.18,
      dmg > 0 ? '💥 Blast −' + around + ' around the ward' : '🔥 −' + around + ' through the ward',
      col,
      12
    );
  }
  // A ward of the other kind lets it straight through
  if (dmg > 0 && hasWard(ts) && !hasWardOfKind(ts, kind) && !(wear && wear.passNoted)) {
    if (wear) wear.passNoted = true;
    addFloat(tx, bH * 0.2, (kind === 'physical' ? '⚔ Physical' : '✨ Magic') + ' — passes the ward', col, 11);
  }
  // Layers: what breaks a ward carries on into the next one of the same kind, on that ward's own rules
  while (dmg > 0) {
    const li = wardLayerOfKind(ts, kind);
    if (li == null) break;
    const layer = li < 0 ? null : ts.wardInner[li],
      type = layer ? layer.type : ts.shieldType;
    let hp = layer ? layer.hp : ts.shieldHp;
    // The ward loses only its take share of what it stops, so a resistant ward stops more. A magic ward
    // resists other elements and unravels to its own; a Physical ward takes physical blows as they come.
    // Bulwark (stackTake < 1): a ward with another layer in the stack wears less from each hit.
    const take =
      (kind === 'physical'
        ? ELEM_WARD_TAKE.crush
        : ELEM_WARD_TAKE[type === opposedElem(elem) ? 'opposed' : 'off']) *
      (layersOfKind(ts, kind) > 1 ? (WARD_RULES.stackTake ?? 1) : 1);
    const blocked = Math.min(dmg, Math.floor(hp / take));
    if (wear) {
      wear.blocked += blocked;
      const worn = Math.max(1, Math.ceil(wear.blocked * take));
      hp -= worn - wear.worn;
      wear.worn = worn;
    } else hp -= Math.max(1, Math.ceil(blocked * take));
    if (layer) layer.hp = hp;
    else ts.shieldHp = hp;
    dmg -= blocked;
    warded = true;
    const wc = elemById(type).col;
    addFloat(
      tx,
      bH * 0.24,
      '🛡 −' + blocked + (take < 1 ? ' resisted' : take > 1 ? ' unravels' : ' blocked'),
      wc,
      12
    );
    VFX.wardBlock(tx, wc);
    if (hp > 0) break;
    if (layer) {
      ts.wardInner.splice(li, 1);
      addFloat(tx, bH * 0.2, '🛡 ' + elemById(type).icon + ' ward beneath SHATTERED!', wc, 15);
      VFX.wardShatter(tx, wc);
    } else breakWard(ts, tx);
    if (wear) {
      wear.blocked = 0;
      wear.worn = 0;
    } // a fresh layer wears from scratch
  }
  dmg += around;
  if (dmg > 0) {
    dealDmgToPlayer(tgt, dmg, tx, wizMidY(tgt));
    addFloat(tx, bH * 0.33, icon + ' −' + dmg, col, 16);
    if (!quiet) spawnParts(tx, wizMidY(tx), col, 16);
  }
  return { hp: Math.max(0, dmg), warded };
}
