// Each frame: move everyone, then draw.
'use strict';

function update(dt) {
  if (scene) {
    wiz.moving = false;
    el.act.hidden = true;
    el.look.hidden = true;
    scene.update(dt);
    if (FieldB && FieldB.active()) updateStrollers(dt); // bystanders hurry indoors
    return;
  }
  if (busy || worldOpen || bagOpen || creating || (Wood && Wood.mapOpen())) {
    wiz.moving = false;
    return;
  }
  updateFallen(dt);
  updateHires(dt);
  let dx = 0,
    dy = 0;
  if (keys.has('arrowleft') || keys.has('a')) dx--;
  if (keys.has('arrowright') || keys.has('d')) dx++;
  if (keys.has('arrowup') || keys.has('w')) dy--;
  if (keys.has('arrowdown') || keys.has('s')) dy++;
  if (!dx && !dy && target) {
    const dist = Math.hypot(target.x - wiz.x, target.y - wiz.y),
      w = dist < 5 ? null : routeStep(wiz, target.x, target.y);
    if (!w) target = null;
    else {
      const tx = w.x - wiz.x,
        ty = w.y - wiz.y,
        d = Math.hypot(tx, ty) || 1;
      dx = tx / d;
      dy = ty / d;
    }
  }
  const len = Math.hypot(dx, dy);
  wiz.moving = len > 0;
  if (len) {
    dx /= len;
    dy /= len;
    const sx = wiz.x,
      sy = wiz.y,
      step = SPEED * (fxOn('fleet') ? FLEET_SPEED : 1) * dt;
    if (!blocked(wiz.x + dx * step, wiz.y)) wiz.x += dx * step;
    if (!blocked(wiz.x, wiz.y + dy * step)) wiz.y += dy * step;
    if (Math.abs(dx) > 0.2) wiz.face = dx > 0 ? 1 : -1;
    const moved = Math.hypot(wiz.x - sx, wiz.y - sy);
    if (moved < step * 0.2) {
      stuckT += dt;
      if (stuckT > 0.35) {
        target = null;
        stuckT = 0;
      }
    } else stuckT = 0;
    wiz.walk += ((dt * moved) / step) * 10;
    if (moved > 0.1) hideSay();
  }
  updateParty(dt);
  updateBanter(dt);
  if (grace > 0) grace -= dt;
  if (inWood()) Wood.tick(folkApi, dt, npcs, wiz, blocked); // the deer
  if (Briar_ && !isKid()) Briar_.tick(folkApi); // its clock, while you're in the Moriquende
  if (window.DurinQuest && !isKid()) window.DurinQuest.tick(folkApi, dt); // the First Delve's roof
  if (Fighters) Fighters.tick(folkApi, dt); // Ponn's wage at dawn
  if (window.ExploreBadgers) window.ExploreBadgers.tick(folkApi, dt); // the cubs' days and your time with them
  if (window.ClemencyQuest && !isKid()) window.ClemencyQuest.tick(folkApi, dt); // Clemency's walk home at dusk
  if (Year && !isKid() && (yearT += dt) > 2) {
    yearT = 0;
    Year.tick(folkApi);
    if (busy) return;
  }
  updateEchoes(dt);
  if (busy) return;
  updateBands(dt);
  if (busy) return;
  updateStrollers(dt);
  if (MAP.crew && window.DelveCrew) DelveCrew.tick(dt, npcs, MAP, crewApi);
  updateWay(dt);
  // a way out? (you must step out of the one you arrived in first)
  const ex = exitAt(wiz.x, wiz.y);
  if (!ex) exitArmed = true;
  else if (exitArmed && !roomLocked()) {
    exitArmed = false;
    takeExit(ex);
    return;
  }
  nearExit = null;
  for (const e of MAP.exits || [])
    if (Math.hypot(e.x + e.w / 2 - wiz.x, e.y + e.h / 2 - wiz.y) < 260) nearExit = e;
  // something to inspect nearby?
  near = null;
  let best = INSPECT_R;
  for (const o of objs) {
    if (!o.lore || !loreOf(o)) continue;
    for (const b of o.decal ? o.fb : o.lb || (o.lb = P.footBoxes(rects, o))) {
      const d = Math.hypot(
        Math.max(b.x - wiz.x, 0, wiz.x - b.x - b.w),
        Math.max(b.y - wiz.y, 0, wiz.y - 9 - b.y - b.h)
      );
      if (d < best) {
        best = d;
        near = o;
      }
    }
  }
  for (const n of npcs) {
    if (n.beast || !present(n)) continue;
    const d = Math.hypot(n.x - wiz.x, (n.y - wiz.y) * 1.3);
    if (d < best + 12) {
      best = d - 12;
      near = Object.assign(n, { npc: n, lore: 'npc' });
    }
  }
  // a traveller stands wherever they like (on a bridge, by a cart, on a roof): beside one, talking to them comes
  // first, and the thing they're standing at gets the second button
  let beside = null;
  for (const n of npcs)
    if (n.reach && near !== n && present(n) && Math.hypot(n.x - wiz.x, (n.y - wiz.y) * 1.3) < n.reach) {
      beside = near && !near.npc ? near : null;
      near = Object.assign(n, { npc: n, lore: 'npc' });
      break;
    }
  // a door beats inspecting things: standing at it, the building itself (and the lamps and statues by
  // it) are always in inspect range, which used to hide the door (Wrenford's Remnant Library); people still win
  nearDoor = null;
  if (!near || !near.npc) {
    let bd = 40;
    for (const dr of doors) {
      const d = Math.hypot(dr.x - wiz.x, (dr.y - wiz.y) * 1.4);
      if (d < bd) {
        bd = d;
        nearDoor = dr;
      }
    }
  }
  nearLook = beside;
  if (nearDoor && near) {
    nearLook = near;
    near = null;
  }
  // the action button: inspect what's near, enter a door, or take the way out you're close to
  if (
    roomLocked() &&
    nearExit &&
    wiz.moving &&
    Math.hypot(nearExit.x + nearExit.w / 2 - wiz.x, nearExit.y - wiz.y) < 50 &&
    performance.now() > lockToastT
  ) {
    lockToastT = performance.now() + 3000;
    toast(
      MAP.ev && MAP.ev.type === 'party'
        ? "They've got the door. No way out but through them."
        : "The Echoes won't let you leave. Deal with them first."
    );
  }
  const exitClose =
    !roomLocked() &&
    nearExit &&
    Math.hypot(nearExit.x + nearExit.w / 2 - wiz.x, nearExit.y + nearExit.h / 2 - wiz.y) <
      (MAP.interior ? 110 : 170);
  el.act.hidden = !(near || nearDoor || exitClose) || !el.say.hidden;
  el.look.hidden = !nearLook || !el.say.hidden;
  if (nearLook) el.look.textContent = '✋ ' + loreOf(nearLook)[0];
  if (near)
    el.act.textContent = (near.npc ? '💬 ' : '✋ ') + (near.npc ? npcTitle(near.npc) : loreOf(near)[0]);
  else if (nearDoor) {
    const l = nearDoor.label || 'Enter'; // a story door's label brings its own icon
    el.act.textContent = /^\p{Extended_Pictographic}/u.test(l) ? l : '🚪 ' + l;
  } else if (exitClose)
    el.act.textContent =
      '⟶ ' + (nearExit.to === 'world' ? (nearExit.label || 'Travel') + ' (world map)' : nearExit.label);
  // remember where you are
  saveT += dt;
  if (saveT > 2) {
    saveT = 0;
    save();
  }
}
let clockT = 0;
function frame(now) {
  if (!running) return;
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (MAP) {
    if (!busy && !worldOpen) {
      const m = (dt * 1000 * 1440) / DAY_MS;
      fwd(m);
      passAwake(m);
    }
    // one bad frame must not stop the loop: with no next frame the map freezes for good (a lecture
    // effect that threw once left you frozen in your seat, the lecture never able to end)
    try {
      update(dt);
      draw(now);
    } catch (e) {
      console.error(e);
    }
  }
  if ((clockT += dt) > 1) {
    clockT = 0;
    renderClock();
    if (Object.keys(mending).length) renderHp(); // a remedy mends as you walk
  }
  requestAnimationFrame(frame);
}
