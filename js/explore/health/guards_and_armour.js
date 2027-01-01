// A companion's guards and their wounds, and armour that breaks and is mended.
'use strict';

// A companion's guards (Thessaly's Brask and Oddny) keep their wounds between fights, as everyone in the party
// does: `guards` on her party entry, their HP by guard (null when both are unhurt). A guard at 0 is down and
// stays out of fights till a night's sleep or a healer puts some HP back. Nothing else heals them, so she
// has to keep them from getting hurt.
const guardMax = a => {
  const c = chars[a.key] || {};
  return ((c.bodyguards && Object.assign({}, c.bodyguards, c.compGuards)) || {}).soak || 0;
};
function mendGuards(a, gain) {
  if (!a.guards) return;
  const mx = guardMax(a);
  a.guards = a.guards.map(h => (gain == null ? mx : Math.min(mx, h + Math.ceil(mx * gain))));
  if (a.guards.every(h => h >= mx)) a.guards = null;
}
function settleGuards(a, left) {
  if (!left || !guardMax(a)) return;
  const mx = guardMax(a);
  a.guards = left.every(h => h >= mx) ? null : left.slice();
}
// Armour (docs/armour-design.md): a fighter in your party whose armour broke in a fight fights without it till a
// smith mends it (`armourBroken` on their party entry). Pennies, by what it is.
const MEND_ARMOUR = { leather: 6, mail: 18, brigandine: 30, halfplate: 48, plate: 72 };
const armourOfAlly = a => (!a.wizard && (fighters[bodyKey(a)] || {}).armour) || null;
const suitOf = a => window.armourInfo && window.armourInfo(armourOfAlly(a));
function settleArmour(a, broke) {
  if (!broke || a.armourBroken || !suitOf(a)) return;
  a.armourBroken = true;
  toast(a.name + '’s armour is broken. A smith could mend it.');
}
// the smith's choices: one for each broken suit in the party
function mendChoices() {
  if (isKid()) return [];
  return allies
    .filter(a => a.armourBroken && suitOf(a))
    .map(a => {
      const cost = MEND_ARMOUR[armourOfAlly(a).kind];
      return {
        label: dlg('mendArmour.mend', {
          who: a.name,
          suit: suitOf(a).name.toLowerCase(),
          price: Money.say(cost)
        }),
        disabled: purse < cost,
        fn: () => {
          purse -= cost;
          a.armourBroken = false;
          renderSpill();
          save();
          toast(dlg('mendArmour.done', { who: a.name }));
        }
      };
    });
}
