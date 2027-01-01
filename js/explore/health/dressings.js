// Field dressings, for fresh wounds between fights.
'use strict';

// A field dressing (linen and salve, a few pennies at a herbwife's or an apothecary's) mends DRESSING.heal HP
// for anyone, you, a companion or a companion's guard, but never in a fight (the satchel won't open in one).
// It only reaches wounds nobody has dressed yet (the user's rule): each person's mark is their HP just after
// their last dressing, and a dressing mends only what they've lost below it; a rest (any sleep, a healer)
// clears the marks, and so does being back at full HP. A flat 5 is a fifth of a guard and a tenth of a wizard.
const DRESSING = { heal: 5, price: 4, n: 3 }; // HP; pennies each; sold in threes
let dressed = {}; // your wizard: key → HP just after the last dressing (saved)
const dressRoom = (hp, mx, mark) => Math.max(0, Math.min(DRESSING.heal, (mark == null ? mx : mark) - hp));
const GRUMBLE_DRESS = dlg.list('GRUMBLE_DRESS.thessaly-watches-the-knot-tied');
// who: -1 you, else an index into allies; gi: one of that ally's guards. Returns {hp, mx, mark} or null.
function dressOf(w, gi) {
  if (w < 0) {
    const key = wizKeys[wizIdx];
    return { hp: hpOf(key), mx: maxHp(key), mark: dressed[key] };
  }
  const al = allies[w];
  if (!al) return null;
  if (gi != null) {
    const mx = guardMax(al),
      g = al.guards || [mx, mx];
    return { hp: g[gi], mx, mark: (al.guardDressed || [])[gi] };
  }
  const mx = allyMax(al);
  return { hp: al.hp == null ? mx : al.hp, mx, mark: al.dressedAt };
}
function dressPerson(w, gi) {
  const d = dressOf(w, gi);
  if (!d || !packCount('dressing')) return;
  const n = dressRoom(d.hp, d.mx, d.mark);
  if (!n) return;
  takeItem('dressing');
  const to = d.hp + n;
  if (w < 0) {
    const key = wizKeys[wizIdx];
    vit[key] = to;
    dressed[key] = to;
    toast('You bind your cuts in clean linen. +' + n + ' HP');
    return;
  }
  const al = allies[w];
  if (gi != null) {
    const g = al.guards ? al.guards.slice() : [d.mx, d.mx];
    g[gi] = to;
    al.guards = g.every(h => h >= d.mx) ? null : g;
    (al.guardDressed = al.guardDressed || [])[gi] = to;
    toast(GRUMBLE_DRESS[Math.floor(Math.random() * GRUMBLE_DRESS.length)]);
    return;
  }
  al.hp = to >= d.mx ? null : to;
  al.dressedAt = to;
  toast(al.name.split(' ')[0] + '’s wounds are dressed. +' + n + ' HP');
}
// the dressing button for a person (or guard) on their satchel page, or '' when there's nothing to dress
function dressBtn(w, gi, who) {
  const d = dressOf(w, gi),
    k = packCount('dressing');
  if (!d || !k || d.hp >= d.mx) return '';
  const n = dressRoom(d.hp, d.mx, d.mark),
    g = gi != null ? ` data-g="${gi}"` : '';
  return n
    ? `<button class="ex-btn iv-dress" data-act="dress" data-w="${w}"${g} type="button">🩹 Dress ${who ? esc(who) + '’s wounds' : 'wounds'} (+${n} HP, ${k} left)</button>`
    : `<button class="ex-btn iv-dress" type="button" disabled title="A dressing only reaches fresh wounds: rest first">🩹 ${who ? esc(who) + ' is' : 'Already'} dressed: rest first</button>`;
}
// rest clears every dressing mark (sleep, a healer)
function clearDressed() {
  dressed = {};
  allies.concat(waiting).forEach(a => {
    a.dressedAt = null;
    a.guardDressed = null;
    delete a.spent; // rested: Endurance and Grit are there to call on again
  });
}
// back at full HP: nothing left that a mark could hold back
function fullDressed() {
  const key = wizKeys[wizIdx];
  if (hpOf(key) >= maxHp(key)) delete dressed[key];
  allies.forEach(a => {
    if (a.hp == null) a.dressedAt = null;
    if (!a.guards) a.guardDressed = null;
  });
}
ITEMS.dressing = {
  name: 'Field dressing',
  draw: drawDressing,
  text:
    'Linen and salve: mends ' +
    DRESSING.heal +
    ' HP for anyone, between fights, from their page on the Party tab. It only reaches fresh wounds: once someone’s been dressed, older wounds wait for a rest.'
};
// a rolled linen bandage, drawn until there's art for it (docs/art-prompts.md, Placeholders)
function drawDressing() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.lineWidth = 3;
  g.strokeStyle = '#6b5a44';
  g.fillStyle = '#efe6d2';
  g.beginPath();
  g.moveTo(30, 34);
  g.quadraticCurveTo(46, 54, 60, 46);
  g.lineTo(58, 56);
  g.quadraticCurveTo(42, 62, 28, 44);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.ellipse(26, 30, 20, 20, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.strokeStyle = '#b9a988';
  g.lineWidth = 2;
  [14, 8].forEach(r => {
    g.beginPath();
    g.arc(26, 30, r, 0, Math.PI * 2);
    g.stroke();
  });
  g.fillStyle = '#a33';
  g.fillRect(22, 26, 8, 8);
  return c.toDataURL();
}
