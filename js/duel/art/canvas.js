// The battle canvas: its size, its context, and the hooks a field battle (js/field_battle.js) takes it over
// with.

const bc = document.getElementById('bcanvas');
let bx = bc.getContext('2d');
// ── Field battles (js/field_battle.js): while one runs, the duel plays its rounds on the Explore map. ──
// It sets fieldHooks (null otherwise), which answer instead of the duel's own: where each seat stands and
// its floor (seatX / seatOf / wizFeetY / wizMidY), the end of a round and of the battle (beginPickPhase /
// showMultiEnd), who is acting (executeElemental / runRoundTicks), a Greater strike's burst (strikeTargets)
// and aiming the player's pick (chooseTarget); the battle screen's own loop and sizing stay off
// (battleLoop / resizeBC). The duel draws on whatever bx is: useBattleCtx(ctx) points it at another
// canvas, useBattleCtx() back at its own.
let fieldHooks = null;
const bxOwn = bx;

function useBattleCtx(ctx) {
  bx = ctx || bxOwn;
}

// The canvas fills the stage between HUD and action bar. The scene itself (bW × bH) is at most
// BC_MAX_ASPECT × the width tall — wizards, projectiles and floats are placed as fractions of bH,
// so a taller scene would leave effects floating far above the wizards and push shield bubbles
// off the sides. The scene is centred (bOffY) and its sky and ground are stretched into the
// bands above and below it.
const BC_MIN_ASPECT = 0.52,
  BC_MAX_ASPECT = 0.85;
let bOffY = 0;

function resizeBC() {
  if (fieldHooks) return; // a field battle: the duel's scene keeps the map's size
  const stage = bc.parentElement;
  // hidden (the app in the background, or the screen not shown): keep the old size, or the canvas
  // shrinks to nothing and stays black when the player comes back
  if (!stage.clientWidth || !stage.clientHeight) return;
  bW = stage.clientWidth;
  bH = Math.round(Math.max(bW * BC_MIN_ASPECT, Math.min(stage.clientHeight, bW * BC_MAX_ASPECT)));
  const fullH = Math.max(bH, stage.clientHeight);
  bOffY = Math.round((fullH - bH) / 2);
  bc.width = bW;
  bc.height = fullH;
}

// Extend the scene's top and bottom pixel rows through the bands around it
function fillSceneBands() {
  const below = bc.height - bOffY - bH;
  if (bOffY > 0) bx.drawImage(bc, 0, bOffY, bW, 1, 0, 0, bW, bOffY);
  if (below > 0) bx.drawImage(bc, 0, bOffY + bH - 1, bW, 1, 0, bOffY + bH, bW, below);
}
