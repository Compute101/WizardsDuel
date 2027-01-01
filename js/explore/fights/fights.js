// A fight that breaks out on the map, and what you win or lose by it.
'use strict';

// walk into an Echo, a crew or a little explorer's boxer: it's fought where it stands, on the battlescape,
// outdoors or in a room (fieldFight; the rollout's phases 1 and 3, docs/field-rollout-plan.md); the battle
// screen below is the fallback when a field fight can't start, and comes back here (afterFight)
function fight(a) {
  if (FieldB && !a.onScreen) return fieldFight(a);
  if (busy || typeof window.startExploreBattle !== 'function') return;
  if (tired() && !(arguments[0] && arguments[0].fists))
    toast('Too tired to cast: you fight with your fists.');
  busy = true;
  keys.clear();
  target = null;
  hideSay();
  save();
  const foes = (a.e.wizard ? [{ key: a.e.wizard, wizard: true }] : []).concat(
    a.e.foes.map(([key, level]) => ({ key, level }))
  );
  const fighting = fitAllies();
  const text = a.e.band
    ? {
        winTitle: cap(a.e.band.name) + ' Broken',
        win: a.e.band.beaten + ' They scatter, leaving their purse and their haul.'
      }
    : a.e.party
      ? {
          winTitle: 'The Crew Breaks',
          win: 'They scatter into the dark streets, leaving their takings behind.'
        }
      : null;
  fade(true).then(() => {
    running = false;
    el.root.classList.remove('active');
    fade(false);
    syncMusic();
    const key = wizKeys[wizIdx];
    if (key === 'hero' && typeof CHAR_DEFS !== 'undefined') CHAR_DEFS.hero = chars.hero;
    window.startExploreBattle({
      wizKey: key,
      foes,
      hp: hpOf(key),
      fists: tired(),
      easy: isKid(),
      ...beltSeat(null),
      allies: fighting.map(x => ({
        key: bodyKey(x),
        fav: x.fav,
        ...(coatOf(x) || {}),
        level: x.level,
        name: x.name,
        hp: x.hp,
        guards: x.guards,
        armourBroken: x.armourBroken,
        basics: basicsOf(x),
        tech: x.tech || null, // the weapon technique you chose for them (techChoice)
        spent: x.spent,
        wizard: x.wizard,
        known: allyKnownFor(x),
        comp: isCompanion(x),
        ...beltSeat(x),
        grow: isCompanion(x) ? x.level || 0 : 0
      })),
      text,
      arena: arenaHere(),
      onEnd: (won, low, allyHp, info, allyGuards, allyArmour, allySpent) =>
        afterFight(a, won, low, key, fighting, allyHp, allyGuards, allyArmour, allySpent)
    });
  });
}
function afterFight(a, won, low, key, fighting, allyHp, allyGuards, allyArmour, allySpent) {
  el.root.classList.add('active');
  running = true;
  busy = false;
  resize();
  syncMusic();
  navGrid = null; // the door may have just opened
  addTime(20); // a fight takes a while
  if (isKid())
    vit[key] = maxHp(key); // a little explorer keeps no wounds
  else if (won && low <= 0)
    vit[key] = Math.max(1, Math.round(maxHp(key) * 0.25)); // struck down, but your side won
  else if (won) vit[key] = Math.max(1, Math.round(Math.min(isFinite(low) ? low : hpOf(key), hpOf(key))));
  else vit[key] = Math.max(1, Math.round(maxHp(key) * 0.25));
  renderHp();
  // allies who fought: they keep their wounds; the fallen are gone
  (allyHp || []).forEach((hp, i) => {
    const al = fighting[i];
    if (!al) return;
    settleGuards(al, (allyGuards || [])[i]);
    if (hp > 0) settleArmour(al, (allyArmour || [])[i]);
    if ((allySpent || [])[i]) al.spent = true;
    if (hp <= 0) allyFalls(al);
    else al.hp = hp;
  });
  if (won)
    growAllies(
      fighting.filter((al, i) => allyHp && allyHp[i] != null),
      Math.max(0, ...(a.e.foes || []).map(f => f[1] || 0), a.e.wizard ? 1 : 0)
    );
  if (a.e.band) {
    afterBandFight(a, won);
  }
  if (won && a.e.incident) {
    actors = actors.filter(x => x !== a);
    a.e.onWin && a.e.onWin();
    grace = ECHO.grace;
  } else if (won && a.e.band) {
    grace = ECHO.grace;
  } else if (won && a.e.party) {
    roomState().done = true;
    actors = actors.filter(x => x !== a);
    purse += (MAP.ev || {}).purse || 0;
    toast('+' + Money.say((MAP.ev || {}).purse || 0) + ' from their packs');
    grace = ECHO.grace;
  } else if (won && a.e.kid) {
    cleared[MAP.id + ':' + a.e.id] = Date.now();
    actors = actors.filter(x => x !== a);
    purse += KID_BOXER_PAY;
    toast('⚔️ The ruffian is knocked down! +' + Money.say(KID_BOXER_PAY));
    grace = ECHO.grace;
  } else if (won) {
    cleared[MAP.id + ':' + a.e.id] = Date.now();
    actors = actors.filter(x => x !== a);
    const got = a.e.foes.reduce((n, [k]) => n + SPILL_YIELD[k.endsWith('_strong') ? 'strong' : 'weak'], 0);
    spill[a.e.el] = (spill[a.e.el] || 0) + got;
    toast('+' + got + ' ' + SPILL[a.e.el][0]);
    grace = ECHO.grace;
  } else {
    const p = MAP.spawns.gate || MAP.spawns.start || Object.values(MAP.spawns)[0];
    wiz.x = p[0];
    wiz.y = p[1];
    if (MAP.interior) setTimeout(() => takeExit({ to: 'out' }), 50); // thrown out into the street
    a.x = a.e.x;
    a.y = a.e.y;
    a.tx = a.x;
    a.ty = a.y;
    toast(
      isKid()
        ? 'Phew! You hop back up, good as new. Try again!'
        : 'You come to, singed and aching, with a quarter of your strength. Find somewhere to rest.'
    );
    grace = ECHO.grace * 2;
  }
  if (Year && !isKid())
    Year.afterFight(folkApi, {
      won,
      party: !!a.e.party,
      incident: a.e.incident || null,
      map: MAP.id,
      type: MAP.type
    });
  renderSpill();
  save();
  last = performance.now();
  requestAnimationFrame(frame);
}
