// Sellswords at the inns (js/explore_hire.js).
'use strict';

// ── hired help: sellswords at the inns (js/explore_hire.js) ──
const Hire = window.ExploreHire || null;
const hireApi = {
  map: () => MAP,
  gameMin: () => gameMin(),
  purse: () => purse,
  addMoney: n => folkApi.addMoney(n),
  state: () => folkApi.quest('hire'),
  allies: () => allies,
  ready: () => !isKid() && !(wizKeys[wizIdx] === 'hero' && magic && !magic.grad),
  topLevel: () => Math.max(0, ...allies.concat(waiting).map(a => (isCompanion(a) && a.level) || 0)),
  levelName: lv => levelName(lv),
  full: () => allies.length >= MAX_ALLIES,
  join: a => {
    allies.push(a);
    renderSpill();
    save();
  },
  drop: al => {
    allies = allies.filter(x => x !== al);
    unbelt(al);
    renderSpill();
    save();
  },
  say: (title, text, ch, k) => {
    sayFace = 'portraits/small/' + k + '.jpg';
    target = null;
    showDialog(title, text, ch);
  },
  toast: s => toast(s)
};
// the ones drinking here, on a free patch of the taproom's floor
function placeHires() {
  if (!Hire) return;
  const taken = new Set();
  npcs.filter(present).forEach(n => taken.add(Math.floor(n.x / T) + ',' + Math.floor(n.y / T)));
  Hire.forHire(hireApi).forEach((h, i) => {
    const f = freeTile(Math.floor(COLS / 2) + [-3, 3, 0][i % 3], Math.floor(ROWS / 2) + 1, taken),
      c = fighters[h.key];
    npcs.push({
      role: 'hire',
      hire: h,
      src: c.sprite,
      scale: c.spriteHeight || 1,
      flip: i % 2 === 1,
      x: (f.tx + 0.5) * T,
      y: (f.ty + 0.7) * T
    });
  });
}
let hireT = 0;
function updateHires(dt) {
  if (!Hire || !allies.some(a => a.hire) || away || !folkApi.calm()) return void (hireT = 0);
  if ((hireT += dt) < RECOVER.after) return;
  hireT = 0;
  Hire.tick(hireApi);
}
