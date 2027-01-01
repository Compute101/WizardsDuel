// Licensed dealers, who keep a limited stock.
'use strict';

let stock = {}; // licensed dealers' shelves (saved): dealer → {day, left: {item: n}}
const buyPotion = price => ({
  label: 'Buy a potion (' + Money.say(price) + ')',
  disabled: purse < price,
  fn: () => {
    purse -= price;
    addItem('potion');
    toast('A potion, wrapped in a rag.');
  }
});

// ── licensed dealers (docs/potions-design.md, "Buying"): each keeps a limited stock of each thing, all of
// it back on the shelf at dawn every few days. Greater anything is never sold. A dealer's first visit
// finds a full shelf; a thing added to a dealer later starts full too.
const DEALERS = {
  coyle: { every: 3, stock: { potionLesser: 3, potion: 2, remedyLesser: 2 } }, // Widow Coyle, Wrenford
  orme: { every: 4, stock: { potion: 2, remedy: 1 } }, // Master Orme, Hollowmere
  crake: { every: 5, stock: { bladeVenom: 2, vialWeak: 2, vialSap: 1 } }, // Captain Crake, Gilden's quay: no questions
  agathe: { every: 2, stock: { antidote: 3 } }, // Mother Agathe, Wrenford
  marda: { every: 3, stock: { antidote: 2 } }, // Old Marda, the Gleaners' Rest
  quarle: {
    every: 2, // Ebenezer Quarle, Gilden: more of everything, dearer
    stock: {
      potionLesser: 4,
      potion: 3,
      remedyLesser: 2,
      remedy: 2,
      manaDraught: 1,
      frostTonic: 1,
      emberTonic: 1,
      fleetfoot: 2,
      antidote: 3
    }
  }
};
// antidotes are cheap (pennies); poisons dear (Captain Crake, js/explore_gilden.js)
const ANTIDOTE_PRICE = { agathe: 9, quarle: Money.s(1), marda: Money.s(1) };
// the shelf's day turns over at dawn (06:00), when the dealers restock
const dawnDay = () => Math.floor((gameMin() - 360) / 1440);
function shelfOf(id) {
  const D = DEALERS[id],
    today = dawnDay();
  let s = stock[id];
  if (!s || today >= s.day + D.every) s = stock[id] = { day: today, left: {} };
  return s;
}
function stockLeft(id, item) {
  const D = DEALERS[id];
  if (!D || !(item in D.stock)) return Infinity;
  const l = shelfOf(id).left[item];
  return l == null ? D.stock[item] : l;
}
// when the shelf fills again, said as a shopkeeper would: tomorrow, the day after tomorrow, in three days
function restockWhen(id) {
  const n = shelfOf(id).day + DEALERS[id].every - dawnDay();
  return n <= 1
    ? dlg('stock.tomorrow')
    : n === 2
      ? dlg('stock.the-day-after-tomorrow')
      : dlg('stock.in-days', { n });
}
// a choice to buy one thing off a dealer's shelf (price in pennies; line, the toast on buying)
function shelfChoice(id, item, price, line) {
  const left = stockLeft(id, item),
    name = ITEMS[item] ? ITEMS[item].name : item,
    an = /^[aeiou]/i.test(name) ? 'an' : 'a';
  if (left < 1)
    return {
      label: dlg('stock.sold-out', { item: name, when: restockWhen(id) }),
      disabled: true
    };
  return {
    label: dlg('stock.buy', {
      a: an,
      item: name.toLowerCase(),
      price: Money.say(price),
      left: left === Infinity ? '' : dlg('stock.left', { n: left })
    }),
    disabled: purse < price,
    fn: () => {
      purse -= price;
      if (left !== Infinity) shelfOf(id).left[item] = left - 1;
      addItem(item);
      renderSpill();
      save();
      toast(line || dlg('stock.wrapped', { A: an === 'an' ? 'An' : 'A', item: name.toLowerCase() }));
    }
  };
}
