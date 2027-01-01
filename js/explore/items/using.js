// Using what you carry: drinking, curing, coating a blade, and what goes into a fight with you.
'use strict';

// a seat's belt for a fight (js/duel/core/state.js newState): how many draughts, and what to do when one is drunk
// heals: each draught's share of HP, strongest first (js/duel drinks the strongest); onDrink(h) takes
// one of that strength off the belt
function beltSeat(a) {
  const b = beltOf(a),
    heals = b.filter(isDraught).map(id => ITEMS[id].heal);
  heals.sort((x, y) => y - x);
  const mana = b.filter(id => id && ITEMS[id] && ITEMS[id].mana).length,
    vials = b.filter(id => id && ITEMS[id] && ITEMS[id].vial).map(id => ITEMS[id].vial);
  return Object.assign(
    {
      belt: heals.length,
      heals,
      onDrink: h => {
        let i = b.findIndex(id => isDraught(id) && ITEMS[id].heal === h);
        if (i < 0) i = b.findIndex(isDraught);
        if (i >= 0) b[i] = null;
      }
    },
    mana
      ? {
          manaDraughts: mana,
          onMana: () => {
            const i = b.findIndex(id => id && ITEMS[id] && ITEMS[id].mana);
            if (i >= 0) b[i] = null;
          }
        }
      : {},
    vials.length
      ? {
          vials,
          onVial: kind => {
            const i = b.findIndex(id => id && ITEMS[id] && ITEMS[id].vial === kind);
            if (i >= 0) b[i] = null;
          }
        }
      : {},
    isKid() ? {} : { onPoison: () => envenomed(a) },
    a ? coatedSeat(a) : elixirSeat()
  );
}
// the edge a companion fights with (`phys.edge` in fighters.json: 'blade' or 'arrow'), the only thing venom
// goes on; wizards and guards have none
const edgeOfAlly = a =>
  (a && !a.wizard && !a.guard && ((fighters[bodyKey(a)] || {}).phys || {}).edge) || null;
const EDGE_WORD = { blade: 'blade', arrow: 'arrows' };
// a companion whose blade or arrows were coated before this fight: js/duel/fighters/gear.js applyElixirs puts the venom on
// their seat, and it's spent with the fight
const coatedSeat = a =>
  a.venom && edgeOfAlly(a)
    ? {
        elixirs: ['venom'],
        onElixirs: () => {
          delete a.venom;
        }
      }
    : {};
// coat a companion's blade or arrows with the picked-up venom
function invCoat(w) {
  const id = itemAt(invSel),
    al = allies[w];
  if (!id || !ITEMS[id].coat || !al || !edgeOfAlly(al) || al.venom) return;
  if (invSel.where === 'belt') invBelt()[invSel.i] = null;
  else {
    const x = pack[invSel.i];
    if (!--x.n) pack[invSel.i] = null;
  }
  invSel = null;
  al.venom = true;
  toast(
    dlg('poison.you-coat-their-edge', {
      who: String(al.name),
      edge: EDGE_WORD[edgeOfAlly(al)]
    })
  );
}
// a venom's buttons: whoever you're looking at, or (all, the Backpack tab) every companion with an edge
function coatButtons(al, all) {
  const btn = (w, label, ok) =>
    `<button class="ex-btn" data-act="coat" data-w="${w}" type="button"${ok ? '' : ' disabled'}>${label}</button>`;
  const one = a => {
    const e = edgeOfAlly(a),
      nm = esc(String(a.name));
    return btn(
      allies.indexOf(a),
      a.venom ? nm + '’s ' + EDGE_WORD[e] + ': coated' : 'Coat ' + nm + '’s ' + EDGE_WORD[e],
      !a.venom
    );
  };
  if (!all) {
    if (!al) return btn(-1, 'No use on a staff', false);
    return edgeOfAlly(al) ? one(al) : btn(-1, 'Nothing for it to go on', false);
  }
  const edged = allies.filter(edgeOfAlly);
  return edged.length ? edged.map(one).join('') : btn(-1, 'No blade or bow in your party', false);
}
// a venomous blade's bleed landed on you or a companion (js/duel/fighters/gear.js venomHit): the wound stays poisoned
function envenomed(a) {
  if (a) {
    if (!a.poison) a.poison = { acc: 0 };
    return;
  }
  const key = wizKeys[wizIdx];
  if (poisoned[key]) return;
  poisoned[key] = { acc: 0 };
  toast(dlg('poison.your-wound-is-poisoned'));
}
// the elixirs you drank before this fight (and a Shade Elixir still working): js/duel/fighters/gear.js applyElixirs puts
// them on you when it starts, then onElixirs spends them (a spar never uses them: its seat doesn't carry)
function elixirSeat() {
  const list = primed.slice();
  if (fxOn('shade')) list.push('shade');
  if (!list.length) return {};
  return {
    elixirs: list,
    onElixirs: () => {
      primed = [];
      delete elixirFx.shade;
    }
  };
}
// drink an elixir outside a fight (from the satchel)
function drinkElixir(id) {
  const it = ITEMS[id];
  if (it.when === 'fight') {
    if (it.coat) return false; // venom goes on a blade or arrows (invCoat), never into you
    if (primed.includes(it.fx)) return toast(dlg('drinkElixir.you-already-have-in-you', { name: it.name }));
    primed.push(it.fx);
    toast(dlg('drinkElixir.you-drink-the-it-sits', { name: it.name }));
    return true;
  }
  if (id === 'wakefulness') {
    if (fxOn('wake')) return toast(dlg('drinkElixir.already-wide-awake'));
    awake = Math.max(0, awake - it.mins);
    elixirFx.wake = it.mins;
    renderTired();
    toast(dlg('drinkElixir.you-drink-the-wakefulness'));
    return true;
  }
  const k = id === 'fleetfoot' ? 'fleet' : 'shade';
  elixirFx[k] = it.mins;
  toast(
    id === 'fleetfoot'
      ? dlg('drinkElixir.you-drink-the-fleetfoot')
      : dlg('drinkElixir.you-drink-the-shade-elixir')
  );
  return true;
}
function drinkPotion() {
  if (allPotions() < 1) return;
  const key = wizKeys[wizIdx];
  takeItem('potion');
  heal(key, Math.ceil(maxHp(key) * POTION_HEAL));
  toast('You drink the potion. Warmth spreads through you.');
}
// drink the picked-up draught: whoever you're looking at drinks it (outside a fight it mends for good)
function invDrink() {
  const did = itemAt(invSel);
  if (!drinkable(did)) return;
  const H = ITEMS[did].heal,
    al = invWho < 0 ? null : allies[invWho];
  if (invSel.where === 'belt') invBelt()[invSel.i] = null;
  else {
    const x = pack[invSel.i];
    if (!--x.n) pack[invSel.i] = null;
  }
  invSel = null;
  if (isRemedy(did)) return drinkRemedy(did, al);
  if (!al) {
    const key = wizKeys[wizIdx];
    heal(key, Math.ceil(maxHp(key) * H));
    toast('You drink the ' + ITEMS[did].name.toLowerCase() + '. Warmth spreads through you.');
  } else {
    const mx = allyMax(al);
    al.hp = Math.min(mx, (al.hp == null ? mx : al.hp) + Math.ceil(mx * H));
    if (al.hp >= mx) al.hp = null;
    toast(al.name + ' drinks the potion.');
  }
}
// drink the picked-up elixir (yours: companions don't take them); it's only used up if it's drunk
function invElixir() {
  const id = itemAt(invSel);
  if (!isElixir(id) || !ITEMS[id].when || !drinkElixir(id)) return;
  if (invSel.where === 'belt') invBelt()[invSel.i] = null;
  else {
    const x = pack[invSel.i];
    if (!--x.n) pack[invSel.i] = null;
  }
  invSel = null;
}
// an antidote: whoever you're looking at drinks it, and their poisoned wound is clean
function invCure() {
  const id = itemAt(invSel),
    al = invWho < 0 ? null : allies[invWho];
  if (!id || !ITEMS[id].cure || !isPoisoned(al)) return;
  if (invSel.where === 'belt') invBelt()[invSel.i] = null;
  else {
    const x = pack[invSel.i];
    if (!--x.n) pack[invSel.i] = null;
  }
  invSel = null;
  curePoison(al);
  toast(
    al
      ? dlg('poison.they-drink-the-antidote', { who: String(al.name).split(' ')[0] })
      : dlg('poison.you-drink-the-antidote')
  );
}
// an antidote's buttons: for you, or (on the Backpack tab, all) any poisoned companion
function cureButtons(al, all) {
  const btn = (w, label, ok) =>
    `<button class="ex-btn" data-act="cure" data-w="${w}" type="button"${ok ? '' : ' disabled'}>${label}</button>`;
  if (!all) {
    const ok = isPoisoned(al);
    return btn(
      al ? allies.indexOf(al) : -1,
      ok ? (al ? esc(String(al.name).split(' ')[0]) + ' drinks it' : 'Drink it now') : 'Not poisoned',
      ok
    );
  }
  let h = btn(-1, isPoisoned() ? 'Drink it now' : 'You’re not poisoned', isPoisoned());
  allies.forEach((a, i) => {
    if (a.poison) h += btn(i, esc(String(a.name).split(' ')[0]) + ' drinks it', true);
  });
  return h;
}
const elixirBtn = id =>
  isElixir(id) && ITEMS[id].when
    ? `<button class="ex-btn" data-act="elixir" type="button">${ITEMS[id].when === 'fight' ? 'Drink it before the fight' : 'Drink it now'}</button>`
    : '';
// a remedy: it starts mending; a second while one is working comes straight back up (wasted)
function drinkRemedy(id, al) {
  const nm = ITEMS[id].name.toLowerCase();
  if (!al) {
    const key = wizKeys[wizIdx];
    if (!mendDone(mending[key]))
      return toast(
        'Your stomach turns over: the ' +
          mending[key].name.toLowerCase() +
          ' is still working, and the ' +
          nm +
          ' comes straight back up. Wasted.'
      );
    mending[key] = startMend(null, id, maxHp(key));
    if (ITEMS[id].cures && isPoisoned()) {
      curePoison(null);
      toast(dlg('poison.the-greater-remedy-draws-it'));
    }
    toast(
      'You drink the ' +
        nm +
        '. A slow, cool steadiness settles in: it will mend you over the next ' +
        ITEMS[id].hours +
        ' hours.'
    );
  } else {
    const who = String(al.name).split(' ')[0];
    if (!mendDone(al.mend))
      return toast(
        who + ' goes green and brings the ' + nm + ' straight back up: the last one is still working. Wasted.'
      );
    al.mend = startMend(null, id, allyMax(al));
    if (ITEMS[id].cures && al.poison) curePoison(al);
    toast(who + ' drinks the ' + nm + '. It will mend them over the next ' + ITEMS[id].hours + ' hours.');
  }
}
