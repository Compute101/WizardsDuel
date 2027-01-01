// A journey as it plays out, leg by leg, with what happens on the way (js/explore_road.js).
'use strict';

let worldBusy = false;

// ═══ ON THE ROAD ═══
// A journey is played on the world map leg by leg (`trip`, saved, so a reload picks it up where it
// stopped): your mark walks the road, the clock runs on, and each leg rolls once whether anything
// happens on it (js/explore_road.js: highwaymen, wild Varg, goblins, a stray Echo, a stone-wight, or a
// pedlar, a shrine, a stranger…). If it does, you stop partway along and it plays out there (fights
// through battle(), with the road's backdrop); then the journey goes on. A lost fight: robbers take a
// third of your money and half your spill, and you're carried to the nearer end of the road.
const Road = () => window.ExploreRoad || null;
const TRIP_MS_PER_HOUR = 230, // how long the mark takes to walk an hour of road
  TRIP_MS_MAX = 2600;
function legHours(A, B) {
  return Math.hypot(B.x - A.x, B.y - A.y) / (WORLD_SPEED * (horse && !horse.hungry ? HORSE_SPEED : 1));
}
function legCtx(A, B, hrs) {
  const R = Road() ? Road().roadOf(A.id, B.id) : { region: 'vale' };
  return {
    a: A.id,
    b: B.id,
    hours: hrs,
    night: darkness() > 0.5,
    kid: isKid(),
    horse: !!(horse && !horse.hungry),
    fleet: fxOn('fleet'),
    horseName: horse ? horse.name : null,
    arena: R.region === 'wild' ? 'forest' : R.region === 'mountain' ? 'quarry' : 'road'
  };
}
function startTrip(path) {
  if (!path || path.length < 2) return;
  trip = { path: path.slice(), leg: 0, f: 0, at: null, pend: null, ev: null };
  worldBusy = true;
  el.root.classList.add('on-road');
  save();
  tripStep();
}
// carry on: walk the rest of this leg (or up to its event), then the next
function tripStep() {
  if (!trip) return;
  const P = trip.path;
  if (trip.leg >= P.length - 1) return tripArrive(locById(P[P.length - 1]), locById(P[P.length - 2]));
  const A = locById(P[trip.leg]),
    B = locById(P[trip.leg + 1]);
  if (!A || !B) return tripEnd();
  const hrs = legHours(A, B);
  if (trip.ev) return tripEvent();
  if (trip.at == null) {
    const ev = Road() ? Road().roll(legCtx(A, B, hrs), folkApi) : null;
    trip.at = ev ? 0.3 + Math.random() * 0.4 : 1;
    trip.pend = ev;
    save();
  }
  const f0 = trip.f,
    f1 = Math.max(f0, trip.at);
  tripWalk(A, B, f0, f1, hrs).then(() => {
    if (!trip) return;
    addTime(hrs * (f1 - f0) * 60);
    trip.f = f1;
    if (trip.pend) {
      trip.ev = trip.pend;
      trip.pend = null;
      save();
      return tripEvent();
    }
    trip.leg++;
    trip.f = 0;
    trip.at = null;
    save();
    tripStep();
  });
}
// the mark walks the road from f0 to f1 of the way from A to B (the map follows it)
function tripWalk(A, B, f0, f1, hrs) {
  const ms = Math.min(TRIP_MS_MAX, Math.max(200, hrs * (f1 - f0) * TRIP_MS_PER_HOUR));
  return new Promise(res => {
    const t0 = performance.now();
    const step = () => {
      if (!trip) return res();
      const k = Math.min(1, (performance.now() - t0) / ms),
        f = f0 + (f1 - f0) * k;
      roadPos = { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f };
      worldView = { cx: roadPos.x, cy: roadPos.y };
      worldPan(0, 0);
      if (k < 1) requestAnimationFrame(step);
      else res();
    };
    step();
  });
}
// something on the road: js/explore_road.js plays it; then on, or (a lost fight) to the nearer end
function tripEvent() {
  const P = trip.path,
    A = locById(P[trip.leg]),
    B = locById(P[trip.leg + 1]),
    hrs = legHours(A, B);
  roadPos = { x: A.x + (B.x - A.x) * trip.f, y: A.y + (B.y - A.y) * trip.f };
  worldView = { cx: roadPos.x, cy: roadPos.y };
  worldPan(0, 0);
  showWorldPanel();
  const ctx = legCtx(A, B, hrs);
  const once = fn => {
    let used = false;
    return x => {
      if (used) return;
      used = true;
      fn(x);
    };
  };
  Road().present(folkApi, ctx, trip.ev, {
    done: once(extra => {
      if (!trip) return;
      if (extra) addTime(extra * 60);
      trip.ev = null;
      trip.at = 1;
      save();
      renderHp();
      tripStep();
    }),
    lost: once(o => {
      if (!trip) return;
      let msg = 'You come round by the roadside, hurt.';
      if (o && o.rob) {
        const g = Math.ceil(purse / 3),
          sp = Math.floor(Object.values(spill).reduce((a, n) => a + n, 0) / 2);
        purse -= g;
        if (sp) folkApi.takeSpill(sp);
        msg =
          'You come round in the ditch. They took ' +
          Money.say(g) +
          (sp ? ' and ' + sp + ' spill' : '') +
          ' and left you the boots.';
      }
      const back = trip.f < 0.5,
        to = back ? A : B;
      addTime(2 * 60);
      tripArrive(
        to,
        back ? B : A,
        msg +
          ' A carter going ' +
          (back ? 'back' : 'on') +
          ' to ' +
          to.name +
          ' takes you in the back of the cart.'
      );
    })
  });
}
function tripEnd() {
  trip = null;
  roadPos = null;
  worldBusy = false;
  el.root.classList.remove('on-road');
}
// the end of the road: a place with a map, or an inn or hold on the world map itself
function tripArrive(stop, from, msg) {
  tripEnd();
  found.add(stop.id);
  if (!stop.map) {
    roadAt = stop.id;
    worldSel = stop;
    worldView = { cx: stop.x, cy: stop.y };
    worldPan(0, 0);
    save();
    toast(msg || 'You reach ' + stop.name + ". It's " + clockLabel() + '.');
    showWorldPanel();
    return;
  }
  // an inn on the road: you come in at the side you came from
  // (a town with several roads in names the gate for each: `arrive` in maps/world.json)
  const spawn =
    stop.kind === 'inn'
      ? from && from.x < stop.x
        ? 'west'
        : 'east'
      : (from && stop.arrive && stop.arrive[from.id]) || stop.spawn;
  worldBusy = true;
  fade(true).then(() => {
    worldBusy = false;
    roadAt = null;
    closeWorld();
    fade(false);
    enterMap(stop.map, spawn).then(() => {
      toast(msg || 'You reach ' + stop.name + ". It's " + clockLabel() + '.');
    });
  });
}
// a save made on the road: back onto the world map where you were, and on with the journey
function resumeTrip() {
  if (!trip || !trip.path || !locById(trip.path[0])) {
    trip = null;
    return;
  }
  openWorld('travel');
  worldBusy = true;
  el.root.classList.add('on-road');
  tripStep();
}
