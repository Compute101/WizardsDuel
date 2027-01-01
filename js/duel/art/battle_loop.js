// The frame loop that draws a battle.

// Only ever one battle loop: starting it again (e.g. after each minigame) replaces the old one.
// Stacked loops used to tick every effect several times per frame, so attacks flashed by.
let battleRAF = 0;

function startBattleLoop() {
  cancelAnimationFrame(battleRAF);
  lastFrameTime = 0;
  battleRAF = requestAnimationFrame(battleLoop);
}

// Per-frame VFX steps are tuned for 60 fps; fk scales them by real elapsed time
let fk = 1;

function battleLoop(ts) {
  if (!battleRunning || fieldHooks) return; // a field battle: the map draws the fight
  battleRAF = requestAnimationFrame(battleLoop);
  // the stage changed size while we weren't looking (app switched away and back): fit it again
  {
    const st = bc.parentElement;
    if (st.clientWidth && (st.clientWidth !== bW || bc.height < st.clientHeight)) resizeBC();
  }
  if (exploreFight && gs.p1) {
    trackLows(); // temporary healing: the lowest each carrying seat has fallen to
    exploreFight.low = Math.min(exploreFight.low, gs.p1.lowHp != null ? gs.p1.lowHp : gs.p1.hp);
  }
  const dt = lastFrameTime ? Math.min(ts - lastFrameTime, 100) : 16;
  lastFrameTime = ts;
  fk = Math.min(dt, 50) / 16.67;
  PLAYERS.forEach(w => tickAnimFrame(w, dt));
  resizeBC();
  bx.setTransform(1, 0, 0, 1, 0, 0);
  const q = quakeOffset();
  bx.save();
  bx.translate(q.x, bOffY + q.y);
  drawBG();
  bx.restore();
  if (!arenaBgActive()) fillSceneBands();
  bx.setTransform(1, 0, 0, 1, q.x, bOffY + q.y); // everything else draws in scene coordinates
  drawPanSweep(); // Infernal Gate exit: the camera swings round behind the wizards
  // Wizard height: capped by width so shield bubbles stay (mostly) on screen on tall phones
  const many = PLAYERS.length > 2,
    gy = wizFeetY();
  PLAYERS.forEach(w => {
    const st = gs[w],
      hasFx = id => st.effects.some(e => e.id === id);
    if (st.gate) return; // gone through the Infernal Gate: off the screen until he steps out
    drawWiz(
      seatX(w) + (gs[w + 'xOff'] || 0),
      gy,
      wizSize(w),
      seatCfg(w).col,
      seatFacesRight(w),
      gs[w + 'anim'],
      hasWard(st),
      hasFx('ward'),
      w,
      hasFx('foresight'),
      wizVisuals(st)
    );
    if (many) {
      // name tags, so everyone can tell the wizards apart
      bx.globalAlpha = st.out ? 0.35 : 0.9;
      bx.fillStyle = seatCfg(w).col;
      bx.font = 'bold 9px Cinzel,serif';
      bx.textAlign = 'center';
      bx.fillText(seatCfg(w).name, seatX(w), gy + bH * 0.05);
      bx.globalAlpha = 1;
    }
  });
  tickProjs();
  tickBeams();
  tickManaBurnFire();
  tickShadowCircles();
  tickDarkRituals();
  tickWardUnravels();
  tickSiphons();
  tickFireballs();
  tickExplosions();
  tickIceCrystals();
  tickIceShards();
  tickBoulders();
  tickStorms();
  tickElemFx();
  tickTideFx();
  tickCounterArcs();
  tickParts();
  tickFloats();
  if (!gs.myTurn && !gs.busy && !passPhone()) {
    bx.fillStyle = `rgba(${hexToRgb(p2Cfg.col)},0.7)`;
    bx.font = 'bold 10px Cinzel,serif';
    bx.textAlign = 'center';
    bx.fillText((PLAYERS.length > 2 ? 'RIVALS ARE' : p2Cfg.name + ' IS') + ' CASTING…', bW * 0.5, bH * 0.08);
  }
  if (passPhone() && gs.myTurn) {
    const twoCfg = seatCfg(gs.turnPlayer);
    const twoNum = PLAYERS.indexOf(gs.turnPlayer) + 1;
    bx.fillStyle = `rgba(${hexToRgb(twoCfg.col)},0.75)`;
    bx.font = 'bold 9px Cinzel,serif';
    bx.textAlign = 'center';
    bx.fillText('PLAYER ' + twoNum + ' — YOUR TURN', bW * 0.5, bH * 0.08);
  }
  refreshHUD();
  refreshStatusBar();
}
