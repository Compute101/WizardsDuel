// What can be carried: draughts, remedies, poisons, herbs and elixirs.
'use strict';

const heal = (key, amt) => {
  vit[key] = Math.min(maxHp(key), hpOf(key) + amt);
};
// ── the backpack and the belts (docs/potions-design.md, "Carrying" and "The inventory screen") ──
// ITEMS: what can be carried. `belt`: it can go on a belt and be drunk in a fight (a Guard and a drink,
// js/duel/fighters/gear.js BELT); `piece`: its picture on the loot sheet.
// A draught carries `heal` (a share of max HP); brewed ones come in three strengths (the Laboratory's bench,
// js/explore_lab.js). A brew that goes wrong is a muddled mixture of its spill (`muddle_<element>`): no use
// to anyone, but Fizzwick can unweave it back into the spill it was (docs/potions-design.md, "As built").
const draughtText = h =>
  'Mends ' +
  Math.round(h * 100) +
  '% of your HP. Drunk in a fight (from a belt) it lasts only that fight, like any healing there.';
const ITEMS = {
  potion: {
    name: 'Healing draught',
    piece: 'potionRed',
    belt: true,
    heal: POTION_HEAL,
    text: draughtText(POTION_HEAL)
  },
  potionLesser: {
    name: 'Lesser draught',
    piece: 'potionRed',
    css: 'filter:saturate(.45) brightness(1.15)',
    belt: true,
    heal: 0.15,
    text: draughtText(0.15)
  },
  potionGreater: {
    name: 'Greater draught',
    piece: 'potionRed',
    css: 'filter:drop-shadow(0 0 4px #ffd860) saturate(1.4)',
    belt: true,
    heal: 0.5,
    text: draughtText(0.5) + ' Never sold on a shelf.'
  }
};
// remedies (docs/potions-design.md, "Remedies"): they mend real HP slowly, spread over game hours, while
// you walk, rest or travel; no use in a fight (the clock's stopped), so they don't go on a belt. One at a
// time: drink a second while one is working and you throw it up (it's wasted; the first works on).
const remedyText = (f, h, x) =>
  'Mends ' +
  Math.round(f * 100) +
  '% of your HP slowly, over ' +
  h +
  ' hours of walking, resting or travel.' +
  ' No use in a fight. One at a time: a second while one is working comes straight back up.' +
  (x || '');
ITEMS.remedyLesser = {
  name: 'Lesser remedy',
  piece: 'potionBlue',
  css: 'filter:saturate(.45) brightness(1.15)',
  mend: 0.2,
  hours: 4,
  text: remedyText(0.2, 4)
};
ITEMS.remedy = { name: 'Remedy', piece: 'potionBlue', mend: 0.4, hours: 6, text: remedyText(0.4, 6) };
ITEMS.remedyGreater = {
  name: 'Greater remedy',
  piece: 'potionBlue',
  css: 'filter:drop-shadow(0 0 4px #9fd8ff) saturate(1.4)',
  mend: 0.7,
  hours: 8,
  cures: true, // and draws a poisoned wound clean
  text: remedyText(0.7, 8, ' It cures a poisoned wound too. Never sold on a shelf.')
};
// poisons and their cure (docs/potions-design.md, "Poisons"): only Captain Crake on Gilden's quay sells
// poisons, no questions asked; antidotes are cheap, from a herbwife, an apothecary or Old Marda. Blade Venom
// isn't drunk: it coats a blade or arrows (`coat`; the user's rule: only an edge takes venom, `phys.edge` in
// fighters.json, so a wizard's staff and fists never do). A companion who carries one is coated from the
// satchel (`a.venom` on their party entry), and for their next fight their Attacks (and, with a blade,
// Grapples) bleed (fx 'venom', js/duel/fighters/gear.js POISON). The vials go on your belt and are thrown in a fight. An antidote cures a
// poisoned wound (POISONED, below).
ITEMS.bladeVenom = {
  name: 'Blade Venom',
  piece: 'potionGreen',
  css: 'filter:hue-rotate(-50deg) saturate(1.9) brightness(.8)',
  elixir: true,
  poison: true,
  coat: true,
  when: 'fight',
  fx: 'venom',
  text: 'Not for drinking, and no use on a staff or fists: it goes on a blade or arrows. Coat a companion’s sword, axe, spear or arrows before a fight, and every Attack of theirs that lands (and a blade’s Grapple) leaves the foe bleeding (3 a round for 2 rounds). It lasts one fight; a dispel can strip it.'
};
ITEMS.vialWeak = {
  name: 'Vial of Weakness',
  piece: 'potionGreen',
  css: 'filter:sepia(.6) hue-rotate(40deg) saturate(1.4)',
  belt: true,
  poison: true,
  vial: 'weak',
  text: 'Put it on your belt and throw it at a foe in a fight, as your turn: for 3 rounds their strikes and blows do a quarter less. A Cleanse or a dispel clears it.'
};
ITEMS.vialSap = {
  name: 'Vial of Sleep-sap',
  piece: 'potionBlue',
  css: 'filter:hue-rotate(60deg) saturate(.7) brightness(1.2)',
  belt: true,
  poison: true,
  vial: 'sap',
  text: 'Put it on your belt and throw it at a foe in a fight, as your turn: half the time they nod off and lose their next pick. A Cleanse or a dispel clears it.'
};
ITEMS.antidote = {
  name: 'Antidote',
  piece: 'potionBlue',
  css: 'filter:hue-rotate(-70deg) saturate(1.3) brightness(1.15)',
  cure: true,
  text: 'Cures a poisoned wound at once (yours or a companion’s). It mends nothing else.'
};
Object.keys(SPILL).forEach(e => {
  ITEMS['muddle_' + e] = {
    name: 'Muddled ' + SPILL[e][0],
    piece: 'potionGreen',
    css: 'filter:sepia(.85) saturate(.7) brightness(.85)',
    muddle: e,
    text:
      'A brew of ' +
      SPILL[e][0] +
      ' that went wrong: cloudy, faintly warm, useless. Fizzwick can unweave it back into the spill it was made from.'
  };
});
// herbs for the bench's balance (js/explore_lab.js HERBS): a healing draught weighs out one bunch of its
// herb with the spill (feverfew for Fire and Lightning, mint for Air and Ice, comfrey for Arcane and Dark).
// Mother Agathe sells them; Fizzwick hands over a few the first time you brew.
const HERB_ITEMS = {
  feverfew: ['Feverfew', ['#7aa83a', '#fff6d8', '#f0c020'], 'Fire and Lightning'],
  mint: ['Mint', ['#3aa860', '#a8e8b0', null], 'Air and Ice'],
  comfrey: ['Comfrey', ['#4a7a40', '#b088d8', null], 'Arcane and Dark']
};
// a herb's icon: a bunch tied with string, drawn once (the room sheets' herbs piece isn't loaded everywhere)
const herbIcons = {};
function herbIcon(h) {
  if (herbIcons[h]) return herbIcons[h];
  const [leaf, bloom, eye] = HERB_ITEMS[h][1],
    c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -0.55 + i * 0.18,
      x1 = 48 + Math.sin(a) * 40,
      y1 = 60 - Math.cos(a) * 52;
    g.strokeStyle = '#4a6a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(48, 84);
    g.quadraticCurveTo(48 + Math.sin(a) * 14, 50, x1, y1);
    g.stroke();
    g.fillStyle = leaf;
    g.beginPath();
    g.ellipse((48 + x1) / 2 + 6, (60 + y1) / 2, 9, 4, a + 0.9, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bloom;
    g.beginPath();
    g.arc(x1, y1, eye ? 7 : 6, 0, Math.PI * 2);
    g.fill();
    if (eye) {
      g.fillStyle = eye;
      g.beginPath();
      g.arc(x1, y1, 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = '#c8a060';
  g.fillRect(40, 66, 16, 6);
  return (herbIcons[h] = c.toDataURL());
}
Object.keys(HERB_ITEMS).forEach(h => {
  const [name, , for_] = HERB_ITEMS[h];
  ITEMS['herb_' + h] = {
    name,
    icon: () => herbIcon(h),
    herb: h,
    text: `A bunch of ${name.toLowerCase()}, tied with string. The Laboratory bench weighs it out with ${for_} spill to temper a healing draught.`
  };
});
// elixirs (docs/potions-design.md, "Elixirs"): brewed at the bench, one from each spill, or bought. Three
// kinds: `fight` ones are drunk beforehand and are on you when your next fight starts (js/duel/fighters/gear.js
// applyElixirs: the key in `fx`); the Mana Draught goes on a belt and is drunk in the fight; `now` ones work
// on the map for `mins` game minutes (elixirFx). Wakefulness owes `crash` hours of tiredness when it wears off.
const ELIXIRS = {
  emberTonic: {
    elem: 'fire',
    name: 'Ember Tonic',
    piece: 'potionRed',
    css: 'filter:hue-rotate(15deg) saturate(1.6) brightness(1.1)',
    when: 'fight',
    fx: 'ember',
    text: 'Drink it before a fight: your strikes do a fifth more for the whole of it. A dispel can strip it.'
  },
  frostTonic: {
    elem: 'ice',
    name: 'Frost Tonic',
    piece: 'potionBlue',
    css: 'filter:saturate(.35) brightness(1.45)',
    when: 'fight',
    fx: 'frost',
    text: 'Drink it before a fight: Fire does a third less to you for the whole of it. A dispel can strip it.'
  },
  tidewardOil: {
    elem: 'water',
    name: 'Tideward Oil',
    piece: 'potionBlue',
    css: 'filter:hue-rotate(-25deg) saturate(1.5)',
    when: 'fight',
    fx: 'tide',
    text: 'Rub it in before a fight: you start it behind a Water ward of 25.'
  },
  stoneskin: {
    elem: 'earth',
    name: 'Stoneskin',
    piece: 'potionGreen',
    css: 'filter:sepia(.7) saturate(.8) brightness(.95)',
    when: 'fight',
    fx: 'stone',
    text: 'Drink it before a fight: you start it in a hide that soaks 20 of the blows, and it costs no upkeep.'
  },
  manaDraught: {
    elem: 'arcane',
    name: 'Mana Draught',
    piece: 'potionBlue',
    css: 'filter:hue-rotate(40deg) saturate(1.8) drop-shadow(0 0 3px #a8b8ff)',
    belt: true,
    mana: 4,
    text: 'Put it on a belt and drink it in a fight, behind a Guard: +4 mana.'
  },
  wakefulness: {
    elem: 'lightning',
    name: 'Wakefulness',
    piece: 'potionGreen',
    css: 'filter:hue-rotate(-60deg) saturate(1.8) brightness(1.2)',
    when: 'now',
    mins: 6 * 60,
    crash: 2 * 60,
    text: 'Six hours off your tiredness at once. When it wears off you crash: two hours more weariness than before.'
  },
  fleetfoot: {
    elem: 'air',
    name: 'Fleetfoot',
    piece: 'potionGreen',
    css: 'filter:saturate(.4) brightness(1.4)',
    when: 'now',
    mins: 2 * 60,
    text: 'For two hours you walk faster, and running from trouble on the road comes off more often.'
  },
  shadeElixir: {
    elem: 'dark',
    name: 'Shade Elixir',
    piece: 'potionGreen',
    css: 'filter:hue-rotate(160deg) saturate(1.2) brightness(.6)',
    when: 'now',
    mins: 60,
    text: "For an hour you're hard to see: Echoes and crews don't notice you unless you walk into them. A fight that starts while it's working starts with you Vanished for two rounds."
  }
};
Object.keys(ELIXIRS).forEach(id => (ITEMS[id] = Object.assign({ elixir: true }, ELIXIRS[id])));
const ELIXIR_OF = {};
Object.keys(ELIXIRS).forEach(id => (ELIXIR_OF[ELIXIRS[id].elem] = id));
const isElixir = id => !!(id && ITEMS[id] && ITEMS[id].elixir);
const isDraught = id => !!(id && ITEMS[id] && ITEMS[id].heal);
const isRemedy = id => !!(id && ITEMS[id] && ITEMS[id].mend);
const drinkable = id => isDraught(id) || isRemedy(id);
