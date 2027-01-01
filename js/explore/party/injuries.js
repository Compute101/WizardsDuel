// A companion struck down goes home to recover.
'use strict';

// recovering at home after being struck down, in game days only (no wait by your own clock, unlike a lesson):
// how bad it is is rolled as they leave (`w` its odds, `days` from and to). `after` is the seconds of quiet map
// before they go, so a story scene that follows the fight still has them in it
const INJURIES = {
  light: { name: dlg('injury.light'), w: 45, days: [4, 8] },
  bad: { name: dlg('injury.bad'), w: 35, days: [10, 18] },
  grave: { name: dlg('injury.grave'), w: 20, days: [21, 30] }
};
const RECOVER = {
  after: 2,
  // healing given to someone recovering: days sooner a bottle. All of it together can halve the time, no more
  potions: {
    potionLesser: 1,
    potion: 2,
    potionGreater: 4,
    remedyLesser: 3,
    remedy: 5,
    remedyGreater: 8
  },
  least: 0.5
};
function rollInjury() {
  let x = Math.random() * Object.values(INJURIES).reduce((t, i) => t + i.w, 0);
  const k = Object.keys(INJURIES).find(k => (x -= INJURIES[k].w) < 0) || 'light',
    [a, b] = INJURIES[k].days,
    days = a + Math.floor(Math.random() * (b - a + 1));
  return { heal: true, hurt: k, from: gameMin(), real: Date.now(), realMs: 0, days, full: days };
}
// an ally who went down in a fight: a companion is struck down and will leave to recover (updateFallen), a
// hireling is gone for good (their belt stays with you, in the backpack)
function allyFalls(al) {
  if (isCompanion(al)) {
    al.wounded = true;
    al.hp = Math.max(1, Math.ceil(allyMax(al) * COMPANION_UP));
  } else {
    allies = allies.filter(x => x !== al);
    unbelt(al);
    toast(al.name + ' fell. You leave them where they lie.');
  }
}
// the struck down go home to recover, once nothing is in front of the map
let fallenT = 0;
function updateFallen(dt) {
  if (!allies.some(a => a.wounded)) {
    fallenT = 0;
    return;
  }
  if (away || !folkApi.calm() || (fallenT += dt) < RECOVER.after) return;
  fallenT = 0;
  // one at a time: each may want something from the backpack before they go
  const al = allies.find(a => a.wounded);
  sendHome(al);
  renderSpill();
  save();
  if (potionsFor(al).length) {
    sayFace = allyFace(al);
    treat(al, dlg('treat.before-they-go', { companion: al.name }));
  }
}
// the healing you carry that would still bring someone recovering back sooner: item ids
function potionsFor(al) {
  const S = al.study;
  if (!S || !S.heal || S.days <= Math.ceil((S.full || S.days) * RECOVER.least) || studyDone(al)) return [];
  return Object.keys(RECOVER.potions).filter(id => packCount(id) + beltCount(belt, id) > 0);
}
// give someone recovering a bottle, as many as help; `then` is what follows (nothing, or back to their bedside)
function treat(al, text, then) {
  const ch = potionsFor(al).map(id => ({
    label: dlg('treat.give', {
      potion: ITEMS[id].name,
      days: inDays(RECOVER.potions[id]),
      left: packCount(id) + beltCount(belt, id)
    }),
    fn: () => {
      const S = al.study;
      if (!potionsFor(al).includes(id) || !takeItem(id)) return;
      S.days = Math.max(Math.ceil(S.full * RECOVER.least), S.days - RECOVER.potions[id]);
      renderSpill();
      save();
      const more = potionsFor(al).length;
      if (studyDone(al) && then) return then();
      treat(
        al,
        more ? dlg('treat.drunk', { companion: al.name }) : dlg('treat.enough', { companion: al.name }),
        then
      );
    }
  }));
  ch.push({ label: dlg('treat.done'), fn: then });
  showDialog(al.name, text + '\n\n(' + studyNote(al) + '.)', ch);
}
// send a companion to wait at a home (what's on their belt stays with the party, in the backpack)
function sendHome(al, quiet) {
  allies = allies.filter(x => x !== al);
  unbelt(al);
  al.at = homeFor(al);
  waiting = waiting.filter(x => x.key !== al.key);
  waiting.push(al);
  if (al.wounded) {
    al.study = rollInjury();
    const injury = INJURIES[al.study.hurt].name,
      days = inDays(al.study.days);
    toast(
      homesHere().includes(al.at)
        ? dlg('sendHome.stays-here-to-recover', { companion: al.name, injury, days })
        : dlg('sendHome.goes-home-to-recover', {
            companion: al.name,
            homes: HOMES[al.at].name,
            injury,
            days
          })
    );
  } else if (!quiet)
    toast(
      homesHere().includes(al.at)
        ? dlg('sendHome.stays-here-and-waits-for', { companion: al.name })
        : dlg('sendHome.heads-off-to-wait-for', { companion: al.name, homes: HOMES[al.at].name })
    );
  placeWaiting();
}
