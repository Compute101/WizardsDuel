// What each companion thinks of you, and gifts (words in js/companion_talk.js).
'use strict';

// ── Regard (step 6, js/companion_talk.js): what each companion thinks of you, −5..5, moved by your big
// choices (a tag: 'zeal', 'mercy', a deed, 'heart_<kind>', 'gilden_<house>'). Only those in your party
// notice, each in a short line ("Malachar approves. “Good.”"). At −5 one leaves for home and won't come back
// till it's −3 or better; gifts (one each between sleeps) raise it, but only as far as Warm.
const Talk = window.CompanionTalk || null;
let regard = {}, // companion key → −5..5 (saved)
  gifted = {}; // given a gift since the last sleep
const regardOf = k => regard[k] || 0;
const regardWord = k => (Talk ? Talk.word(regardOf(k)) : '');
const nameOfKey = k => {
  if (GUARDS[k]) return GUARDS[k].name;
  const a = allies.concat(waiting).find(x => x.key === k);
  return a ? a.name : k === 'partner' ? 'your partner' : (chars[k] || {}).name || k;
};
const fillTalk = (s, me) =>
  s
    .replace(/\{name\}/g, yourName())
    .replace(/\{partner\}/g, nameOfKey('partner'))
    .replace(/\{me\}/g, me || '');
function shiftRegard(al, d) {
  const was = regardOf(al.key),
    now = Math.max(Talk.MIN, Math.min(Talk.MAX, was + d));
  regard[al.key] = now;
  if (now <= Talk.LEAVE_AT && allies.includes(al)) walkOut(al);
  return now - was;
}
function approve(tag) {
  if (!Talk || !tag) return;
  let any = false;
  allies.filter(isCompanion).forEach(al => {
    const d = Talk.taste(al.key, tag);
    if (!d) return;
    any = true;
    const line = Talk.react(al.key, tag, d);
    toast(
      al.name +
        (d > 1
          ? ' ' + dlg('approve.approves-greatly')
          : d > 0
            ? ' approves.'
            : d < -1
              ? ' ' + dlg('approve.disapproves-greatly')
              : ' disapproves.') +
        (line ? ' “' + fillTalk(line, al.name) + '”' : '')
    );
    shiftRegard(al, d);
  });
  if (any) banterNudge(tag === 'zeal' || tag === 'mercy' ? tag : 'deed');
}
// fed up: off home, and sulking there till you've made it up
function walkOut(al) {
  al.sulk = true;
  sendHome(al, true);
  toast(
    dlg('walkOut.leaves-you-for', {
      companion: al.name,
      homes: HOMES[al.at].name,
      fillTalk: fillTalk(
        (Talk.LEAVE[al.key] || dlg('walkOut.im-done')).replace(/\{name\}/g, yourName()),
        al.name
      )
    })
  );
  placeWaiting();
}
// gifts they'd like that you could give now: {id, label, give()}
const ALE_PRICE = 4; // pennies, a pint at the bar
function giftsFor(al) {
  const G = Talk && Talk.GIFTS[al.key];
  if (!G) return [];
  const out = [];
  G.likes.forEach(id => {
    if (id === 'potion' && allPotions() > 0) out.push({ label: 'Give a potion', give: () => takePotions(1) });
    else if (id === 'ale' && Party && Party.placeKind(MAP) === 'tavern' && purse >= ALE_PRICE)
      out.push({
        label: 'Buy them a pint (' + Money.short(ALE_PRICE) + ')',
        give: () => (purse -= ALE_PRICE)
      });
    else if (id.startsWith('spill:')) {
      const e = id.slice(6);
      if ((spill[e] || 0) > 0)
        out.push({ label: 'Give a piece of ' + SPILL[e][0], give: () => (spill[e] -= 1) });
    }
  });
  return out;
}
function giveGift(al, g) {
  g.give();
  gifted[al.key] = true;
  if (regardOf(al.key) < Talk.GIFT_CAP) shiftRegard(al, 1);
  if (al.sulk && regardOf(al.key) >= Talk.BACK_AT) delete al.sulk;
  sayFace = allyFace(al);
  showDialog(al.name + ' · ' + regardWord(al.key), fillTalk(Talk.pick(Talk.GIFTS[al.key].thanks), al.name), [
    { label: dlg('giveGift.walk-on') }
  ]);
  renderSpill();
  save();
}
// gift choices for a dialog (none if they've had one since you last slept)
function giftChoices(al) {
  if (!Talk || gifted[al.key]) return [];
  return giftsFor(al).map(g => ({ label: '🎁 ' + g.label, fn: () => giveGift(al, g) }));
}
