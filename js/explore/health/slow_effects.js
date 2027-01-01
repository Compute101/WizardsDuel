// What works on you as time passes: remedies, elixirs and a poisoned wound.
'use strict';

// remedies at work: yours in `mending` (by wizard key), an ally's on its party entry (`a.mend`); each is
// {left: HP still to mend, per: HP a game minute, acc: the fraction carried over, name}
let mending = {};
// elixirs: `primed` the fight elixirs drunk and waiting for your next fight (their fx keys); elixirFx the map
// ones still working, game minutes left ({fleet, shade, wake})
let primed = [],
  elixirFx = {};
// A poisoned wound (docs/potions-design.md, "Poisons"): a venomous blade's bleed (js/duel/fighters/gear.js POISON) leaves it
// after the fight. It stops a night's sleep mending you and drains POISONED.drain of max HP an hour, awake or
// asleep, never below 1 HP, until an antidote, a Greater Remedy or a healer cures it. Yours in `poisoned`
// (wizard key → {acc}), a companion's as `a.poison` on their party entry. A little explorer is never poisoned.
const POISONED = { drain: 0.02 };
let poisoned = {};
const isPoisoned = a => (a ? !!a.poison : !!poisoned[wizKeys[wizIdx]]);
function poisonTick(min) {
  if (!(min > 0) || !chars) return;
  const drain = (p, mx) => {
    p.acc = (p.acc || 0) + (min / 60) * POISONED.drain * mx;
    const n = Math.floor(p.acc);
    p.acc -= n;
    return n;
  };
  Object.keys(poisoned).forEach(key => {
    if (!maxHp(key)) return;
    const n = drain(poisoned[key], maxHp(key));
    if (n > 0) vit[key] = Math.max(1, hpOf(key) - n);
  });
  allies.concat(waiting).forEach(a => {
    if (!a.poison) return;
    const mx = allyMax(a),
      n = drain(a.poison, mx);
    if (n > 0) a.hp = Math.max(1, (a.hp == null ? mx : a.hp) - n);
  });
}
// cure: you (null) or a companion; all: everyone (a healer)
function curePoison(a) {
  if (a) delete a.poison;
  else delete poisoned[wizKeys[wizIdx]];
}
function cureAllPoison() {
  poisoned = {};
  allies.concat(waiting).forEach(a => delete a.poison);
}
const fxOn = k => elixirFx[k] > 0;
function elixirTick(min) {
  Object.keys(elixirFx).forEach(k => {
    if (!(elixirFx[k] > 0)) return delete elixirFx[k];
    elixirFx[k] -= min;
    if (elixirFx[k] > 0) return;
    delete elixirFx[k];
    if (k === 'wake') {
      awake += ELIXIRS.wakefulness.crash;
      toast(dlg('elixirTick.the-wakefulness-wears-off'));
    } else if (k === 'fleet') toast(dlg('elixirTick.the-fleetfoot-wears-off'));
    else if (k === 'shade') toast(dlg('elixirTick.the-shade-elixir-wears-off'));
  });
}
function startMend(m, id, mx) {
  const it = ITEMS[id],
    tot = mx * it.mend;
  return { left: tot, per: tot / (it.hours * 60), acc: 0, name: it.name };
}
// n whole HP to add from a remedy over min game minutes (and how much of it is still to come)
function mendStep(m, min) {
  const amt = Math.min(m.left, m.per * min);
  m.left -= amt;
  m.acc += amt;
  const n = Math.floor(m.acc);
  m.acc -= n;
  return n;
}
const mendDone = m => !m || m.left <= 0.01;
// time passes (walking, a fight, sleep, travel): the remedies work
function mendTick(min) {
  if (!(min > 0) || !chars) return;
  Object.keys(mending).forEach(key => {
    const m = mending[key];
    if (!m) return;
    const n = mendStep(m, min);
    if (n > 0 && maxHp(key)) vit[key] = Math.min(maxHp(key), hpOf(key) + n);
    if (mendDone(m)) {
      delete mending[key];
      if (key === wizKeys[wizIdx]) toast('The ' + m.name.toLowerCase() + ' has done its work.');
    }
  });
  // Stamina: their wounds mend by themselves
  allies.concat(waiting).forEach(a => {
    if (a.hp == null || a.wounded || !basicsAtNow(a).includes('stamina')) return;
    const mx = allyMax(a);
    a.stam = (a.stam || 0) + (mx * basicInfo('stamina').perHour * min) / 60;
    const n = Math.floor(a.stam);
    a.stam -= n;
    a.hp = Math.min(mx, a.hp + n);
    if (a.hp >= mx) a.hp = null;
  });
  allies.concat(waiting).forEach(a => {
    if (!a.mend) return;
    const n = mendStep(a.mend, min);
    if (n > 0 && a.hp != null) {
      a.hp = Math.min(allyMax(a), a.hp + n);
      if (a.hp >= allyMax(a)) a.hp = null;
    }
    if (mendDone(a.mend)) delete a.mend;
  });
}
// the satchel's chips for elixirs at work or waiting for a fight
function elixirChips() {
  let h = '';
  primed.forEach(k => {
    const id = Object.keys(ITEMS).find(i => ITEMS[i].elixir && ITEMS[i].fx === k);
    if (id)
      h += `<span class="iv-chip elx" title="On you when your next fight starts">⚗ ${ITEMS[id].name}: next fight</span>`;
  });
  const NAMES = { wake: 'Wakefulness', fleet: 'Fleetfoot', shade: 'Shade Elixir' };
  Object.keys(elixirFx).forEach(k => {
    if (fxOn(k))
      h += `<span class="iv-chip elx">⚗ ${NAMES[k]}: ${elixirFx[k] >= 60 ? Math.round(elixirFx[k] / 60) + ' h' : Math.ceil(elixirFx[k]) + ' min'}</span>`;
  });
  return h;
}
// what a remedy still has to mend, as whole HP (the HP bar's green ghost)
const mendLeft = m => (m && !mendDone(m) ? Math.ceil(m.left) : 0);
const mendHours = m => (m && m.per ? Math.max(1, Math.round(m.left / m.per / 60)) : 0);
