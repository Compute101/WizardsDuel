// Travelling on the world map: roads, hours, inns, your horse, and the panel for each place.
'use strict';

// ═══ WORLD MAP ═════════════════════════════════════════════════════
// Drawn on a 1000 x 700 parchment. From an exit ('travel') you can travel to a place
// you know; from the 🗺 button ('view') you can only look.
let worldMode = 'view',
  worldSel = null,
  worldOpen = false;
// Travel takes time: WORLD_SPEED parchment units an hour on the road, and a journey stops at the first wayside
// inn on its way (kind 'inn' in maps/world.json: no map of its own), where you can sleep before going on.
// roadAt is the inn you're at (saved): while it's set the world map stays open.
const WORLD_SPEED = 25,
  HORSE_SPEED = 2; // a horse (bought from the ostler in Wrenford) halves the hours
// Stabling: every night you sleep at an inn (a town's, a wayside one, Marda's safe house) your horse costs
// STABLE_FEE (pennies: hay, oats and a stall). Can't pay, and she goes hungry (horse.hungry): no faster than walking until she's stabled
// or has grazed at a camp (free). The Healing House's elves see to her for nothing.
const STABLE_FEE = 6;
const stableTag = () => (horse ? ' · stabling ' + Money.short(STABLE_FEE) : '');
function stabling() {
  if (!horse) return '';
  if (purse >= STABLE_FEE) {
    purse -= STABLE_FEE;
    horse.hungry = false;
    renderSpill();
    return ' ' + horse.name + ' is stabled, fed and watered: ' + Money.say(STABLE_FEE) + '.';
  }
  horse.hungry = true;
  return (
    " You can't pay for " +
    horse.name +
    "'s stabling. She goes hungry, and will be no faster than you on foot until she's fed."
  );
}
function graze() {
  if (!horse) return '';
  const was = horse.hungry;
  horse.hungry = false;
  return ' ' + horse.name + ' grazes by the camp' + (was ? ' and is fit to ride again.' : '.');
}
// on the road (see ON THE ROAD below): the journey under way, saved, and where your mark is on the map
let trip = null, // {path: [location ids], leg, f (how far along this leg), at (where its event is), pend, ev}
  roadPos = null;
let roadAt = null,
  horse = null;
const locById = id => world.locations.find(l => l.id === id);
function hereLoc() {
  if (trip) return null; // on the road: between places
  return roadAt ? locById(roadAt) : MAP && locationOfMap(MAP.id);
}
const hoursFmt = h => {
  const m = Math.round(h * 60);
  return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
};
// the shortest way by road (each place on it must be on the map), cut at the first inn after the start
function journey(from, to) {
  if (!from || !to) return null;
  const dist = { [from.id]: 0 },
    prev = {},
    todo = new Set([from.id]);
  while (todo.size) {
    let u = null;
    for (const id of todo) if (u == null || dist[id] < dist[u]) u = id;
    todo.delete(u);
    if (u === to.id) break;
    for (const [a, b] of world.roads) {
      const v = a === u ? b : b === u ? a : null;
      if (!v) continue;
      const V = locById(v);
      if (!V || !visible(V)) continue;
      const d = dist[u] + Math.hypot(V.x - locById(u).x, V.y - locById(u).y);
      if (dist[v] == null || d < dist[v]) {
        dist[v] = d;
        prev[v] = u;
        todo.add(v);
      }
    }
  }
  if (dist[to.id] == null) return null;
  const path = [to.id];
  while (path[0] !== from.id) path.unshift(prev[path[0]]);
  const speed = WORLD_SPEED * (horse && !horse.hungry ? HORSE_SPEED : 1);
  let units = 0,
    inn = null;
  for (let i = 1; i < path.length; i++) {
    const A = locById(path[i - 1]),
      B = locById(path[i]);
    units += Math.hypot(B.x - A.x, B.y - A.y);
    if (!inn && B.kind === 'inn' && i < path.length - 1)
      inn = { stop: B, hours: units / speed, path: path.slice(0, i + 1) };
  }
  return { stop: to, hours: units / speed, inn, path };
}
const arriveText = h => {
  const t = (clock + h * 60) % 1440,
    a = Math.floor(t / 60),
    m = Math.floor(t % 60),
    up = awake + h * 60;
  return (
    'about ' +
    (a < 10 ? '0' : '') +
    a +
    ':' +
    (m < 10 ? '0' : '') +
    m +
    (isKid()
      ? ''
      : up >= AWAKE.drain
        ? ', exhausted: it will cost you HP'
        : up >= AWAKE.tired
          ? ', too tired to cast'
          : '')
  );
};
function reachable(l) {
  return !l.locked && !kidBarredLoc(l) && (found.has(l.id) || (l.seenFrom || []).some(id => found.has(id)));
}
function visible(l) {
  return l.known || found.has(l.id) || (l.seenFrom || []).some(id => found.has(id));
}
// 🗺 / M: the wood's own map while you walk the Moriquende (with a way on to the world map), else the world map
function openMapView() {
  if (inWood() && !(FieldB && FieldB.active())) {
    keys.clear();
    target = null;
    hideSay();
    if (Wood.openMap(folkApi, el.root, () => openWorld('view'))) return;
  }
  openWorld('view');
}
function openWorld(mode) {
  if (FieldB && FieldB.active()) return toast('Not in the middle of a fight!');
  worldMode = mode;
  worldOpen = true;
  worldZoom = 1;
  worldPtrs.clear();
  worldDrag = null;
  inkStart = new Map(); // a drawing cut short starts again
  keys.clear();
  target = null;
  hideSay();
  const here = hereLoc(),
    [WW, WH] = worldDims();
  worldSel = here || null;
  worldView = roadPos
    ? { cx: roadPos.x, cy: roadPos.y }
    : here
      ? { cx: here.x, cy: here.y }
      : { cx: WW / 2, cy: WH / 2 };
  el.world.hidden = false;
  worldPan(0, 0);
  el.worldTitle.textContent = world.name;
  showWorldPanel();
  requestAnimationFrame(drawWorldLoop);
}
function closeWorld() {
  if (trip) {
    toast("You're on the road: there's no turning off it here.");
    return;
  }
  if (roadAt) {
    toast("You're on the road: travel on, or back the way you came.");
    return;
  }
  worldOpen = false;
  el.world.hidden = true;
  exitArmed = false;
}
function showWorldPanel() {
  if (trip && trip.path) {
    // on the road: where from, where to, nothing to press
    const P = trip.path,
      A = locById(P[Math.min(trip.leg, P.length - 1)]),
      B = locById(P[Math.min(trip.leg + 1, P.length - 1)]),
      dest = locById(P[P.length - 1]),
      R = A && B && Road() ? Road().roadOf(A.id, B.id) : null;
    el.wpName.textContent = R ? R.name.charAt(0).toUpperCase() + R.name.slice(1) : 'On the road';
    el.wpText.textContent =
      'On the road from ' +
      (A ? A.name : '?') +
      ' to ' +
      (B ? B.name : '?') +
      (dest && dest !== B ? ', bound for ' + dest.name : '') +
      '. ' +
      clockLabel() +
      '.';
    el.wpGo.textContent = horse ? '🐎 Riding…' : '🥾 Walking…';
    el.wpGo.disabled = true;
    el.wpInn.hidden = true;
    el.wpMore.hidden = true;
    el.wpWalk.hidden = true;
    return;
  }
  const l = worldSel,
    here = hereLoc();
  el.wpName.textContent = l ? l.name : world.name;
  let text = l ? l.blurb : '';
  const isHere = l && here && l.id === here.id;
  // standing at a hold with no map of its own (Stonedeep): not when you're inside its walkable Delve
  const atHold = isHere && l.kind === 'hold' && !l.map && roadAt === l.id;
  let can = false,
    label = 'Travel',
    inn = null;
  if (!l) {
    label = 'Travel';
  } else if (atHold) {
    const mq = quests.mine || {};
    label = '⛏ Go down into the Delve';
    can = !!window.Mine && !!hero && !!mq.asked;
    if (!mq.asked) text += " The gate wardens turn you away: you've no business here.";
    else if (mq.best) text += ' The Thane has named the Delve ' + mq.best + '.';
  } else if (isHere && l.kind === 'inn' && !l.map) {
    const full = hpOf(wizKeys[wizIdx]) >= maxHp(wizKeys[wizIdx]);
    label = sleepy() || !full ? '🛏 Sleep here' + stableTag() : 'Not tired yet';
    can = sleepy() || !full;
    text += " You've been awake " + Math.floor(awake / 60) + ' hours.';
  } else if (isHere) {
    label = worldMode === 'travel' ? 'Stay here' : 'You are here';
    can = worldMode === 'travel';
  } else if (l.sea && !kidBarredLoc(l)) {
    // over the sea (the Red Wallow): no road, a ship from its port's harbour (js/explore_gilden.js)
    const port = world.locations.find(o => o.id === l.sea);
    label = '⛵ Take ship at ' + (port ? port.name : 'the harbour');
  } else if (l.locked || kidBarredLoc(l)) {
    label = kidBarredLoc(l) ? '🚫 Too scary' : 'Not yet';
  } else if (!reachable(l)) {
    label = 'Unknown';
  } else if (worldMode !== 'travel') {
    label = 'Walk to a road out to travel';
  } else {
    const j = journey(here, l);
    if (!j) {
      label = 'No road there';
    } else {
      can = true;
      inn = j.inn;
      label = (horse ? 'Ride' : 'Travel') + ' (' + hoursFmt(j.hours) + ')';
      if (horse && horse.hungry)
        text += ' ' + horse.name + " is hungry: she'll go no faster than you walk until she's stabled.";
      text +=
        ' ' +
        (horse ? 'On ' + horse.name + ', you' : 'You') +
        "'d arrive " +
        arriveText(j.hours) +
        '.' +
        (j.inn
          ? ' Or stop on the way at ' + j.inn.stop.name + ', arriving ' + arriveText(j.inn.hours) + '.'
          : '');
    }
  }
  el.wpText.textContent = text;
  el.wpGo.textContent = label;
  el.wpGo.disabled = !can;
  el.wpInn.hidden = !inn;
  if (inn) el.wpInn.textContent = 'Stop at ' + inn.stop.name + ' (' + hoursFmt(inn.hours) + ')';
  // a hold has a guest-hall too
  if (atHold && (quests.mine || {}).asked) {
    const full = hpOf(wizKeys[wizIdx]) >= maxHp(wizKeys[wizIdx]);
    el.wpInn.hidden = false;
    el.wpInn.textContent = sleepy() || !full ? '🛏 Sleep in the guest-hall' + stableTag() : 'Not tired yet';
    el.wpInn.disabled = !(sleepy() || !full);
  } else el.wpInn.disabled = false;
  // a hold's third button: a better finished Delve offered as the hold that was
  const more = atHold ? holdMore() : null;
  el.wpMore.hidden = !more;
  if (more) el.wpMore.textContent = more.label;
  // and, once there is a hold that was, a way in to walk it
  const walk = atHold && canWalkHold();
  el.wpWalk.hidden = !walk;
}
// the walkable Delve (js/delve_map.js): the hold that was, its gate the way in
function canWalkHold() {
  const q = quests.mine || {};
  return !!(q.canon && window.DelveMap && window.MapBuilder && hero);
}
function walkHold() {
  if (worldBusy || !canWalkHold()) return;
  worldBusy = true;
  fade(true).then(() => {
    worldBusy = false;
    roadAt = null;
    closeWorld();
    fade(false);
    enterMap('delve:0', 'gate').then(() => {
      const c = quests.mine.canon,
        nm = c.ending && c.ending.name ? c.ending.name : 'the Stoneheart Delve';
      toast('Past the gatehouse and in: ' + nm + ', as it was.');
    });
  });
}
function holdMore() {
  const q = quests.mine || {};
  // the hold's smith, at the gate: broken armour in your party, a suit at a time
  const mend = q.asked && mendChoices()[0];
  if (mend)
    return {
      label: mend.label,
      go: () => {
        if (mend.disabled) toast(dlg('mendArmour.short'));
        else mend.fn();
        showWorldPanel();
      }
    };
  if (q.canonOffer && !canonFixed())
    return {
      label: '📜 Let this be the hold that was',
      go: () => {
        const name = q.canonOffer.ending ? q.canonOffer.ending.name : 'your new Delve';
        if (takeCanonOffer())
          toast(
            'Durin: "Aye. ' +
              name[0].toUpperCase() +
              name.slice(1) +
              ' it is. That\'s the hold the songs will have."'
          );
        showWorldPanel();
      }
    };
  return null;
}
function worldMore() {
  const m = holdMore();
  if (m && !worldBusy) m.go();
}
function worldGo(toInn) {
  const l = worldSel;
  if (!l || worldBusy) return;
  const here = hereLoc();
  if (here && l.id === here.id) {
    if (l.kind === 'hold' && !l.map) {
      if (toInn === true) {
        const st = stabling(),
          t = sleep(SLEEP_HEAL.bed);
        save();
        toast("You sleep in Stonedeep's guest-hall. You wake at " + t + '.' + st);
        showWorldPanel();
      } else openMine();
      return;
    }
    if (l.kind === 'inn') {
      const st = stabling(),
        t = sleep(SLEEP_HEAL.bed);
      save();
      toast('You take a bed at ' + l.name + '. You wake at ' + t + '.' + st);
      showWorldPanel();
    } else closeWorld();
    return;
  }
  const no = Year && !isKid() && Year.blockTravel ? Year.blockTravel(folkApi, l) : null;
  if (no) {
    toast(no);
    return;
  }
  let j = journey(here, l);
  if (!j) return;
  if (toInn === true && j.inn) j = j.inn;
  startTrip(j.path);
}
