// The party's backpack and everyone's belt.
'use strict';

const PACK_SLOTS = 16,
  BELT_SLOTS = 4;
const emptySlots = n => Array(n).fill(null);
function loadPack(s) {
  pack = Array.isArray(s.pack) ? s.pack.map(x => (x && ITEMS[x.id] && x.n > 0 ? x : null)) : [];
  while (pack.length < PACK_SLOTS) pack.push(null);
  belt = Array.isArray(s.belt) ? s.belt.slice(0, BELT_SLOTS).map(x => (ITEMS[x] ? x : null)) : [];
  while (belt.length < BELT_SLOTS) belt.push(null);
  if (!Array.isArray(s.pack) && s.potions > 0) {
    // an older save counted potions: they go in the backpack, and up to four onto your belt
    let n = s.potions;
    for (let i = 0; i < BELT_SLOTS && n > 0; i++, n--) belt[i] = 'potion';
    if (n) pack[0] = { id: 'potion', n };
  }
  allies.forEach(beltOf);
}
const beltOf = a => {
  if (!a) return belt;
  if (!Array.isArray(a.belt)) a.belt = emptySlots(BELT_SLOTS);
  return a.belt;
};
const packCount = id => pack.reduce((t, x) => t + (x && x.id === id ? x.n : 0), 0);
const beltCount = (b, id) => b.filter(x => x === id).length;
// your potions: the backpack's and your own belt's (what a shop or a badger counts)
const allPotions = () => packCount('potion') + beltCount(belt, 'potion');
function addItem(id, n = 1) {
  if (n <= 0) return;
  const x = pack.find(x => x && x.id === id);
  if (x) x.n += n;
  else {
    const i = pack.indexOf(null);
    if (i >= 0) pack[i] = { id, n };
    else pack.push({ id, n }); // never full: no encumbrance (the slots are only for laying things out)
  }
}
// take n from the backpack (the last stack first), then from your belt
function takeItem(id, n = 1) {
  for (let i = pack.length - 1; i >= 0 && n > 0; i--) {
    const x = pack[i];
    if (!x || x.id !== id) continue;
    const k = Math.min(n, x.n);
    x.n -= k;
    n -= k;
    if (!x.n) pack[i] = null;
  }
  for (let i = belt.length - 1; i >= 0 && n > 0; i--)
    if (belt[i] === id) {
      belt[i] = null;
      n--;
    }
  return n <= 0;
}
const takePotions = n => takeItem('potion', Math.min(n, allPotions()));
// an ally leaving (sent home, or fallen) leaves their belt in the backpack
function unbelt(a) {
  (a.belt || []).forEach(id => id && addItem(id));
  a.belt = emptySlots(BELT_SLOTS);
}
