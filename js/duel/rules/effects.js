// Buffs and curses: putting them on, taking them off, and cleansing.

// ── Enchantments: st.effects = [{id,type,kind:'buff'|'curse',name,icon,rounds|null,...params}] ──
// Most buffs have no round timer, as in tabletop mode: they last until a Dispel strips them (or an
// Arcane strike unweaves them), and a "next strike" buff until it's used. A buff whose effect has
// `timed:true` keeps its `rounds`: the ones that pay out every round (Regen, Simulacrum, Danse Macabre)
// and the short bursts (Frenzy, Blink, Counter). Curses keep their timers.
// (Set BUFF_TIMERS true to give every buff its `rounds` back, as before.)
const BUFF_TIMERS = false;

function untimedBuff(eff) {
  return !BUFF_TIMERS && eff.kind === 'buff' && !eff.timed;
}

function effectsOf(st, type) {
  return ((st && st.effects) || []).filter(e => e.type === type);
}

function takeEffect(st, type, pred) {
  const i = (st.effects || []).findIndex(e => e.type === type && (!pred || pred(e)));
  if (i < 0) return null;
  return st.effects.splice(i, 1)[0];
}

function countMinions(st, minion) {
  return effectsOf(st, 'minion').filter(e => e.minion === minion).length;
}

function addEffect(who, eff, fromWho) {
  const st = gs[who],
    x = seatX(who);
  if (eff.kind === 'curse' && !eff.poison && effectsOf(st, 'warding').length) {
    addFloat(x, bH * 0.3, '🔰 ' + eff.name + ' resisted!', '#88ccff', 12);
    VFX.curseWarded(x);
    return false;
  }
  if (eff.type === 'lock') {
    if (catLocked(who, eff.cat)) return false;
    // No back-to-back locks: the round this would block must not follow a locked round
    if (st.lastLockedRound != null && gs.round + 1 - st.lastLockedRound < 2) {
      addFloat(x, bH * 0.3, '💪 Breaks free!', '#cccccc', 12);
      return false;
    }
    st.lastLockedRound = gs.round + 1; // the round the lock actually blocks
  }
  // Same enchantment again refreshes it; minions stack instead (`raise` at a time, up to `max`)
  if (eff.type === 'minion') {
    const n = Math.min(eff.raise || 1, (eff.max || Infinity) - countMinions(st, eff.minion));
    if (n <= 0) return false;
    for (let i = 0; i < n; i++)
      st.effects.push(
        Object.assign(
          { from: fromWho },
          eff,
          eff.soak ? { hp: eff.soak } : {},
          untimedBuff(eff) ? { rounds: null } : {},
          { uid: ++minionUid }
        )
      );
    syncMinionVisuals(st);
    addFloat(x, bH * 0.26, eff.icon + ' ' + eff.name + (n > 1 ? ' ×' + n : '') + '!', '#88ffcc', 13);
    return true;
  }
  st.effects = st.effects.filter(e => e.id !== eff.id);
  st.effects.push(Object.assign({ from: fromWho }, eff, untimedBuff(eff) ? { rounds: null } : {}));
  addFloat(x, bH * 0.26, eff.icon + ' ' + eff.name + '!', eff.kind === 'curse' ? '#cc88ff' : '#88ffcc', 13);
  return true;
}

function removeEffects(who, list, reason) {
  const st = gs[who],
    x = seatX(who);
  list.forEach(e => {
    st.effects = st.effects.filter(f => f !== e);
    if (e.type === 'minion' && e.healOnRemove) {
      st.hp = Math.min(st.maxHp, st.hp + e.healOnRemove);
      addFloat(x, bH * 0.42, '+' + e.healOnRemove + ' 💀', '#88ffcc', 11);
    }
  });
  if (list.length) {
    addFloat(x, bH * 0.3, reason + ': ' + list.map(e => e.icon).join(' '), '#ffaaff', 12);
    if (reason === '✦ Dispelled') VFX.stripped(x);
  }
  syncMinionVisuals(st);
}

function buffsOf(st) {
  return (st.effects || []).filter(e => e.kind === 'buff');
}

// Poisons (venom's bleed, a thrown vial) hurt like curses but aren't magic: no Cleanse, Purge or Tide
// clears them, only time or an antidote (the user's rule), so they're left out here
function cursesOf(st) {
  return (st.effects || []).filter(e => e.kind === 'curse' && !e.poison);
}

function catLocked(who, cat) {
  return effectsOf(gs[who], 'lock').some(e => e.cat === cat);
}

// Curses worth cleansing: Enthral springs as the next spell is paid for, so cleansing it then is too late
function cleansableCurses(st) {
  return cursesOf(st).filter(e => e.type !== 'enthral');
}

// Cleanse Self comes in the wheel's three rings, like the tabletop Cleanse: the inner ring clears 1
// curse, the middle 2, the outer every one (CLEANSE_COUNT), for that ring's Dispel cost. The worst go
// first (CURSE_HARM; ties: the newest). all: Mary's Purge clears every one.
const CLEANSE_COUNT = [1, 2, Infinity];

const CURSE_HARM = {
  agony: 5,
  dot: 4,
  silence: 4,
  incomeDrain: 3,
  vuln: 3,
  spellbind: 3,
  tithe: 2,
  candle: 2,
  bewitch: 2,
  risk: 1,
  lock: 1,
  drenched: 1,
  enthral: 0
};

function cursesWorstFirst(st) {
  const c = cursesOf(st);
  return c
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (CURSE_HARM[b.e.type] || 1) - (CURSE_HARM[a.e.type] || 1) || b.i - a.i)
    .map(x => x.e);
}

function elemCleanse(who, all, tier) {
  const st = gs[who],
    curses = all ? cursesOf(st) : cursesWorstFirst(st).slice(0, CLEANSE_COUNT[(tier || 1) - 1]);
  if (curses.length) removeEffects(who, curses, '✦ Cleansed');
  else addFloat(seatX(who), bH * 0.28, '✦ Nothing to cleanse', '#ffaaff', 13);
  VFX.cleanse(seatX(who));
  anim(who, 'shield', 700);
}

function elemStatusTags() {
  const tags = [];
  if (suddenDeathLevel())
    tags.push(
      `<span class="status-tag sudden">⚡ SUDDEN DEATH · damage ×${suddenDeathMult().toFixed(2)} · +${suddenDeathMana()} mana</span>`
    );
  PLAYERS.forEach(w => {
    const st = gs[w],
      name = seatCfg(w).name;
    if (hasFreeSpell(w)) tags.push(`<span class="status-tag ward">✨ ${name} FREE SPELL</span>`);
    if (hasWard(st)) {
      const el = elemById(st.shieldType);
      tags.push(
        `<span class="status-tag ward">🛡 ${name} ${el.id === 'guard' ? '' : el.icon + ' '}${el.id === 'guard' ? 'GUARD' : el.name.toUpperCase() + ' WARD'} ${wardLabel(st)}${ELEM_WARD_ROUNDS ? ' (' + st.shield + ')' : ''}</span>`
      );
    }
    (st.effects || [])
      .filter(e => e.type !== 'minion')
      .forEach(e => {
        tags.push(
          `<span class="status-tag ${e.kind === 'curse' ? 'timedrain' : 'regen'}">${e.icon} ${name} ${e.name.toUpperCase()}${e.type === 'skin' ? ' ' + e.hp + (e.bark ? ' +' + Object.values(e.bark).reduce((a, b) => a + Math.max(0, b), 0) : '') : ''}${e.charges > 1 ? ' ×' + e.charges : ''}${e.rounds != null ? ' (' + e.rounds + ')' : ''}${e.frayed ? ' 🌀' : ''}</span>`
        );
      });
    // A totem shows its own HP (it's smashed, not dispelled)
    effectsOf(st, 'minion')
      .filter(m => m.minion === 'totem')
      .forEach(m => {
        tags.push(
          `<span class="status-tag regen">${m.icon} ${name} ${m.name.toUpperCase()} ${m.hp} HP</span>`
        );
      });
    const minions = effectsOf(st, 'minion').filter(m => m.minion !== 'totem');
    if (minions.length)
      tags.push(
        `<span class="status-tag foresight">${minions.map(m => m.icon).join('')} ${name} ×${minions.length}</span>`
      );
  });
  return tags;
}
