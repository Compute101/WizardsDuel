// What a field battle (js/field_battle.js) needs from the map.
'use strict';

// ── Field battles (trial, js/field_battle.js): the fight plays out here on the map, with everyone nearby ──
// Every fight that breaks out on the map is fought there (fieldFight), with everyone near it joining in.
// Test → ⚔ Battle in the Streets opens a set piece on Hollowmere's east bank (startFieldTrial).
const FieldB = window.FieldBattle;
// tiles: groups on the city maps stand 6–8 tiles apart, so only those that have wandered together join
// (at 8, a Cindergate fight averaged 3.4 Echoes, up to 7, against the 2 the battle screen was tuned for)
const FIELD_JOIN = 6;
const FIELD_SLOT = 'wd-field-slot'; // the trial reuses one save slot instead of making a new one each time
let heroAt = null; // where the hero stood in a field battle, while they're down (drawn by the battle)
const fieldApi = {
  // Lead or Trust, remembered per companion between fights
  setLead(k, on) {
    if (on) leading[k] = true;
    else delete leading[k];
  },
  get T() {
    return T;
  },
  WIZ_H,
  map: () => ({ cols: COLS, rows: ROWS, id: MAP.id }),
  // townsfolk standing about keep their tiles: nobody fights through them
  blocked: (x, y) =>
    blocked(x, y) || npcs.some(n => present(n) && Math.abs(n.x - x) < T / 2 && Math.abs(n.y - y) < T / 2),
  solid: (x, y) => solid(x, y),
  img: src => imgOf(src),
  // a map piece drawn flat, centred on (x, y) and w wide, if its sheet is here (the Greatspine's trap-plates)
  piece: (c, kind, x, y, w) => {
    const q = rects[kind],
      A = q && atlases[q[4]];
    if (!A) return false;
    const h = (q[3] * w) / q[2];
    c.drawImage(A, q[0], q[1], q[2], q[3], x - w / 2, y - h / 2, w, h);
    return true;
  },
  heroSprite: () => chars[wizKeys[wizIdx]].sprite,
  homeElem: () => hero && hero.elem,
  root: () => el.root,
  scene: s => setScene(s),
  dialog: (t, x) => showDialog(t, x),
  toast: m => toast(m),
  ctx: () => ctx, // the duel draws its fighters and effects straight onto the map's canvas
  placeHero: p => {
    if (p) {
      wiz.hidden = !!p.hide; // the battle draws the hero itself (the duel's drawWiz)
      heroAt = { x: p.x, y: p.y };
      wiz.x = p.x;
      wiz.y = p.y;
      wiz.face = p.face;
      wiz.moving = !!p.moving;
      if (p.moving) wiz.walk += 0.35;
    } else wiz.x = -9999; // down: the battle draws the fallen hero
  }
};
if (FieldB) FieldB.attach(fieldApi);
// the hero's seat: what they know (too tired: fists only)
function fieldHero(tx, ty) {
  const key = wizKeys[wizIdx];
  if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
  const u = { key, hero: true, team: 'A', hp: hpOf(key), tx, ty, ...beltSeat(null) };
  if (tired()) u.known = { glyphs: [], elems: [], cats: [], rings: 1, skin: false };
  return u;
}
