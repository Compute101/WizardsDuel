// What your wizard knows, and learning more.
'use strict';

// ── what your wizard knows (the University Year, docs/world-design.md) ──
// `magic` (saved): {glyphs (indices into the 12), elems, cats, rings, skin, grad}. A new wizard knows
// nothing but the Actions; the Library, Laboratory, lectures and exams teach the rest. It goes into
// battle as chars.hero.known (js/duel/rules/known.js: elemUnlearnt / ringUnlearnt / mgKnows), with the home element's
// opposite barred for good. Saves from before the Year know everything but the barred element.
const ELEM_IDS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark']; // the wheel's order
const oppOf = e => ELEM_IDS[(ELEM_IDS.indexOf(e) + 4) % 8];
const GLYPHS = ['ϟ', 'Δ', '∇', 'Ψ', 'Ω', '∞', '☽', '✸', '⊕', '⊗', 'θ', 'Φ'];
function freshMagic() {
  return { glyphs: [], elems: [], cats: [], rings: 1, skin: false };
}
function fullMagic(home, electives) {
  const ban = oppOf(home),
    els = electives ? [home].concat(electives) : ELEM_IDS.filter(e => e !== ban);
  return {
    glyphs: GLYPHS.map((_, i) => i),
    elems: els,
    cats: ['damage', 'protect', 'dispel'],
    rings: 3,
    skin: true,
    grad: true
  };
}
function applyMagic() {
  const d = chars && chars.hero;
  if (!d || !hero) return;
  if (isKid() && !(magic && magic.grad)) magic = fullMagic(hero.elem); // a little explorer knows it all
  if (!magic) magic = freshMagic();
  d.known = magic;
  d.forbidden = [oppOf(hero.elem)];
  d.book = book; // read by the duel engine's spellbookFor
  if (d._atk0 == null) d._atk0 = (d.phys && d.phys.atk) || 4;
  d.phys = Object.assign({}, d.phys, { atk: d._atk0 + (magic.atk || 0) }); // the Boxing Club's champion hits harder
}
// add to what you know: {glyphs, elems, cats, rings, skin}
function learn(o) {
  if (!magic) magic = freshMagic();
  ['glyphs', 'elems', 'cats'].forEach(k => {
    (o[k] || []).forEach(v => {
      if (!magic[k].includes(v)) magic[k].push(v);
    });
  });
  if (o.rings) magic.rings = Math.max(magic.rings || 1, o.rings);
  if (o.skin) magic.skin = true;
  if (o.atk) magic.atk = (magic.atk || 0) + o.atk;
  if (o.grad) {
    if (!magic.grad) noteDeed('graduate');
    magic.grad = true;
  }
  applyMagic();
  save();
}
function graduate(electives) {
  noteDeed('graduate');
  magic = fullMagic(hero.elem, electives);
  applyMagic();
  save();
}
// one line for the satchel: what you can cast
function magicLine() {
  if (!hero || !magic) return '';
  if (magic.grad && magic.rings >= 3)
    return (
      'Graduate: ' +
      magic.elems.map(e => cap(e)).join(', ') +
      '; every wheel and ring. Barred: ' +
      cap(oppOf(hero.elem)) +
      '.'
    );
  const cats = magic.cats.map(c => ({ damage: 'strikes', protect: 'wards', dispel: 'dispels' })[c]);
  return (
    (cats.length
      ? 'You can cast ' +
        cats.join(', ') +
        ' (' +
        ['inner', 'middle', 'outer'][(magic.rings || 1) - 1] +
        ' ring)' +
        (magic.elems.length ? ' in ' + magic.elems.map(cap).join(', ') : '') +
        '.'
      : 'No magic yet: Attack, Guard and Grapple only.') +
    (magic.glyphs.length ? ' Glyphs: ' + magic.glyphs.map(i => GLYPHS[i]).join(' ') + '.' : '') +
    ' Barred: ' +
    cap(oppOf(hero.elem)) +
    '.'
  );
}
