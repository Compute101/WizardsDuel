// What fighters carry: potions, elixirs, poisons, Stillmark's gear.

// Stillmark's gear (the Front Lines' Act II, fighters.json `gear`): weapons made against magic by the wizards
// Stillmark keeps in its warded gaols. A fighter can carry any of:
//   silence {pct, rounds}: a silence staff; an Attack of his that lands also Silences (Mordant's curse: the
//     struck wizard's spells fail pct of the time for that many rounds).
//   potions n (+ potionHeal, a share of max HP): when he's hurt he drinks one instead of fighting (behind a Guard).
//   unravel n: enchanted crossbow bolts; a shot that lands also unravels n from a magic ward (a seal takes it).
//   blade {dmg, elem}: a runed sword; each swing that reaches also cuts dmg magic that only a ward stops.
//   magicResist pct: warded plate; his magic strikes take pct less (it's gear, so no dispel strips it).
const HALLOW_GEAR = { potionAt: 0.45, potionHeal: 0.35, silenceIcon: '🔇' };
// A belt (Explore: you and each companion carry up to four draughts, docs/potions-design.md "Carrying"):
// the same drink as Hallowmark's potions, a Guard and a drink as the round's pick ({act:'guard', potion:true}),
// mending `heal` of max HP (the Explore potion's 30%; in a fight whose wounds carry it's temporary healing,
// like any). onDrink tells Explore to take it off the belt. A companion's AI drinks below `at` of its HP, `chance`
// of the time (beltDrinkPick); you drink with the 🧪 Drink button.
const BELT = { heal: 0.3, at: 0.45, chance: 0.8 };

// heals: each draught's share of HP, strongest first (brewed draughts come in three strengths); the strongest
// is drunk first, and onDrink(heal) says which went
function beltUp(who, n, onDrink, heals) {
  const st = gs[who];
  st.potions = n;
  st.potionHeal = BELT.heal;
  st.beltHeals = Array.isArray(heals) && heals.length === n ? heals.slice() : null;
  st.belt = true;
  st.onDrink = onDrink || null;
}

// Elixirs (Explore, docs/potions-design.md "Elixirs"): drunk before a fight, they're on you when it starts.
// ember: your strikes +20% for the fight (a buff, so a Dispel can strip it); frost: Fire does 35% less to you;
// tide: you start behind a Water ward; stone: you start in Steelhide that needs no upkeep (from nobody); shade:
// the Shade Elixir was still working, so you start Vanished for 2 rounds. A Mana Draught is drunk in the fight
// (MANA_DRAUGHT below). onUsed tells Explore they've been spent.
const ELIXIR_FX = { ember: 1.2, frost: 0.35, tide: 25, stone: 20, shade: 2 };

function applyElixirs(who, list, onUsed) {
  const st = gs[who];
  list.forEach(k => {
    if (k === 'ember')
      st.effects.push({
        id: 'embertonic',
        type: 'ember',
        kind: 'buff',
        mult: ELIXIR_FX.ember,
        name: 'Ember Tonic',
        icon: '🔥',
        rounds: null,
        from: who
      });
    else if (k === 'frost')
      st.effects.push({
        id: 'frosttonic',
        type: 'resist',
        kind: 'buff',
        elem: 'fire',
        pct: ELIXIR_FX.frost,
        name: 'Frost Tonic',
        icon: '❄️',
        rounds: null,
        from: who
      });
    else if (k === 'tide') raiseWard(who, 'water', ELIXIR_FX.tide, 0, true);
    else if (k === 'stone') {
      const sk = SKIN_DEFAULT;
      st.effects.push({
        id: 'stoneskin',
        type: 'skin',
        kind: 'buff',
        name: 'Stoneskin',
        icon: '🪨',
        col: '#a8a49a',
        alpha: sk.alpha,
        shine: sk.shine,
        hp: ELIXIR_FX.stone,
        rounds: null,
        from: null
      });
    } else if (k === 'venom')
      st.effects.push({
        id: 'bladevenom',
        type: 'venom',
        kind: 'gear', // venom on steel, not a spell: no dispel strips it
        name: 'Blade Venom',
        icon: '🐍',
        rounds: null,
        from: who
      });
    else if (k === 'shade')
      st.effects.push({
        id: 'shadeelixir',
        type: 'absorbNext',
        keep: true,
        kind: 'buff',
        timed: true,
        rounds: ELIXIR_FX.shade,
        name: 'Shade Elixir',
        icon: '🌑',
        from: who
      });
  });
  if (onUsed)
    try {
      onUsed();
    } catch (e) {}
}

// A Mana Draught from the belt: a Guard and a drink, +MANA_DRAUGHT mana. A companion's AI drinks one when it
// can't afford a middle-ring spell.
const MANA_DRAUGHT = 4;
const canDrinkMana = who => {
  const st = gs && gs[who];
  return !!(st && st.manaDraughts > 0 && !st.out && st.mana < MAX_MANA);
};

const manaPick = who => ({
  type: 'el',
  cat: 'protect',
  act: 'guard',
  manaDraught: true,
  target: who,
  ok: true
});

const canDrink = who => {
  const st = gs && gs[who];
  return !!(st && st.belt && st.potions > 0 && !st.out && st.hp < st.maxHp);
};
const drinkPick = who => ({ type: 'el', cat: 'protect', act: 'guard', potion: true, target: who, ok: true });

function beltDrinkPick(who) {
  const st = gs[who];
  if (canDrinkMana(who) && st.mana < 3 && st.hp >= st.maxHp * BELT.at && Math.random() < 0.6)
    return manaPick(who);
  if (!canDrink(who) || st.hp >= st.maxHp * BELT.at || Math.random() > BELT.chance) return null;
  return drinkPick(who);
}

// Poisons (Explore, docs/potions-design.md "Poisons"). Venom only goes on an edge (the user's rule): a blade or
// arrows, `phys.edge` 'blade' / 'arrow' in fighters.json (`edgeOf`); never a wizard's staff or fists, a hammer or
// claws. Blade Venom (fx 'venom', coated on a companion's blade or arrows before a fight, so applyElixirs puts it
// on their seat) and a foe with `venom` on its cfg (goblins, some highwaymen on the roads) make every Attack that
// lands bleed, and a Grapple too with a blade (not with a bow): a physical DoT (POISON.bleed). A bleed that
// lands on a seat carrying `onPoison` tells Explore, which leaves that wound poisoned after the fight (a lasting
// ailment, cured by an antidote). Thrown vials ride on your belt (`vials`: ['weak', 'sap', …]) and are thrown as
// your turn at a foe in reach, no minigame: Weakness (their strikes and blows ×0.75 for 3 rounds) or Sleep-sap
// (half the time they nod off and lose their next pick). They hurt like curses but are poisons (`poison` on the
// effect): no Cleanse, dispel, Purge or Tide clears them, only time (or an antidote, for the lasting wound).
// The coating itself is gear, not a buff, so no dispel strips it either.
const POISON = {
  bleed: { dmg: 3, rounds: 2 },
  weak: { mult: 0.75, rounds: 3 },
  sap: { pct: 0.5, rounds: 2 }
};

const VIALS = {
  weak: { name: 'Vial of Weakness', icon: '🥀', col: '#a8c070' },
  sap: { name: 'Vial of Sleep-sap', icon: '💤', col: '#9fb4ff' }
};
const vialsOf = who => (gs && gs[who] && gs[who].vials) || [];
const canThrow = (who, kind) => {
  const st = gs && gs[who];
  return !!(st && !st.out && vialsOf(who).includes(kind) && foesOf(who).some(f => !gs[f].out));
};
// a vial pick: an Attack in form (so it's free, aimed and reached like a throw), but it throws the vial
const vialPick = (who, kind) => ({ type: 'el', cat: 'damage', act: 'attack', vial: kind, ok: true });

function castVial(kind) {
  const who = gs.turnPlayer;
  if (!gs.myTurn || gs.busy || !canThrow(who, kind)) return;
  chooseTarget(who, vialPick(who, kind));
}

// Blade Venom or a venomous foe: a blow that landed on `hit` leaves it bleeding
const edgeOf = who => physOf(who).edge || null;

function venomHit(who, hit, grapple) {
  if (!hit || hit === who || !gs[hit] || gs[hit].out || gs[hit].hp <= 0) return;
  const edge = edgeOf(who);
  if (!edge || (grapple && edge !== 'blade')) return;
  if (!effectsOf(gs[who], 'venom').length && !seatCfg(who).venom) return;
  if (isVanished(hit)) return;
  const added = addEffect(
    hit,
    {
      id: 'dot-venom',
      type: 'dot',
      kind: 'curse',
      poison: true,
      elem: 'earth',
      dmgKind: 'physical',
      dmg: POISON.bleed.dmg,
      rounds: POISON.bleed.rounds,
      name: 'Venom',
      icon: '🐍'
    },
    who
  );
  if (added === false) return;
  addFloat(seatX(hit), bH * 0.4, '🐍 Envenomed', '#9fd86a', 12);
  if (gs[hit].onPoison)
    try {
      gs[hit].onPoison();
    } catch (e) {}
}

// throw a vial (executeAction): it shatters on them as a curse
function throwVial(who, action, cb) {
  const st = gs[who],
    tgt = action.target,
    v = VIALS[action.vial];
  const i = (st.vials || []).indexOf(action.vial);
  if (!v || i < 0 || !gs[tgt] || gs[tgt].out) {
    combatTimeout(cb, 300);
    return;
  }
  st.vials.splice(i, 1);
  if (st.onVial)
    try {
      st.onVial(action.vial);
    } catch (e) {}
  addFloat(seatX(who), bH * 0.3, v.icon + ' Throws a vial', v.col, 13);
  anim(who, 'cast', 500);
  spawnProj(...castFrom(who, seatX(who), wizMidY(who)), seatX(tgt), wizMidY(tgt), 'physical', v.col, () => {
    spawnParts(seatX(tgt), wizMidY(tgt), v.col, 14);
    if (isVanished(tgt)) {
      addFloat(seatX(tgt), bH * 0.3, '👻 It shatters on nothing', '#b8a0e8', 12);
      return;
    }
    const eff =
      action.vial === 'weak'
        ? { id: 'vial-weak', type: 'weak', mult: POISON.weak.mult, rounds: POISON.weak.rounds }
        : { id: 'vial-sap', type: 'sap', pct: POISON.sap.pct, rounds: POISON.sap.rounds };
    if (
      addEffect(
        tgt,
        Object.assign(
          { kind: 'curse', poison: true, name: v.name.replace('Vial of ', ''), icon: v.icon },
          eff
        ),
        who
      ) !== false
    )
      addFloat(seatX(tgt), bH * 0.36, v.icon + ' ' + v.name.replace('Vial of ', ''), v.col, 13);
  });
  combatTimeout(cb, 1000);
}

function gearOf(who) {
  return (gs[who] && seatCfg(who).gear) || null;
}

// Starting gear: warded plate is a resist that dispels can't touch (kind 'gear'); potions are counted per seat
function addStartingGear(who) {
  const st = gs[who],
    g = st.cfg && st.cfg.gear;
  if (!g) return;
  if (g.potions) st.potions = g.potions;
  if (g.magicResist)
    st.effects.push({
      id: 'wardedplate',
      type: 'resist',
      kind: 'gear',
      magicOnly: true,
      pct: g.magicResist,
      name: 'Warded Plate',
      icon: '🛡️',
      rounds: null,
      from: who
    });
}

// A landed blow from a silence staff: Mordant's Silence on whoever it struck
function silenceStaffHit(who, hit) {
  const g = gearOf(who);
  if (!g || !g.silence || !hit || gs[hit].out || gs[hit].hp <= 0 || (isFighter(hit) && !isSpelljack(hit)))
    return;
  addEffect(
    hit,
    {
      id: 'staffsilence',
      type: 'silence',
      kind: 'curse',
      pct: g.silence.pct,
      rounds: g.silence.rounds,
      name: 'Silence Staff',
      icon: HALLOW_GEAR.silenceIcon
    },
    who
  );
}

// A runed blade (a Stillmark captain's): every swing that reaches its target also cuts with `blade.dmg` magic
// of `blade.elem`. Only a ward stops that part: a Guard turns the steel (`miss 'guard'`) but not the runes, and
// a skin soaks only blows. A dodge, Vanish or Foresight means the swing never reached, so nothing cuts.
function runedBladeHit(who, r) {
  const g = gearOf(who),
    b = g && g.blade;
  if (!b || !r || (r.miss && r.miss !== 'guard')) return;
  const tgt = r.tgt;
  if (!tgt || !gs[tgt] || gs[tgt].out || gs[tgt].hp <= 0) return;
  const col = b.col || '#cfe6ff';
  spawnParts(seatX(tgt), wizMidY(tgt), col, 12);
  addFloat(seatX(tgt), bH * 0.31, '✦ Runed blade', col, 12);
  elemIncoming(tgt, b.dmg, b.elem || 'arcane', '✦', col, false, null, true, 0, 'magic');
}
