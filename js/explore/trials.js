// The Test menu's ways in: the Front Lines, the cutscenes, the Briar, the Ledger and the battle in the
// streets.
'use strict';

// ── The Front Lines (js/front_lines.js): Test → ⚔ The Front Lines opens Explore on its own save slot on the
// Tusk March, and the campaign runs its skirmishes as field battles through frontFight ──
const FRONT_SLOT = 'wd-front-slot';
const FRONT_MAPS = /^(tusk_|hallow_|spine_)/; // the campaign's zones (js/front_lines.js ZONES)
let frontMode = false;
function frontFight(o) {
  const key = wizKeys[wizIdx];
  fieldStart(
    Object.assign({}, o, {
      onEnd: res => {
        wiz.hidden = false;
        exitArmed = false;
        if (wiz.x < 0 && heroAt) {
          wiz.x = heroAt.x;
          wiz.y = heroAt.y;
        }
        if (res.aborted) vit[key] = Math.max(1, Math.round(res.heroHp));
        else
          vit[key] = res.won
            ? Math.max(1, Math.round(res.heroHp))
            : Math.max(1, Math.round(maxHp(key) * 0.25));
        if (res.aborted !== 'failed' && res.aborted !== 'left') settleAllies(res); // your companions' wounds
        renderHp();
        syncMusic();
        save();
        o.onEnd && o.onEnd(res);
      },
      fallback: () => {
        toast("The skirmish couldn't be fought here.");
        o.onEnd && o.onEnd({ won: false, aborted: 'failed', heroHp: hpOf(key), units: [] });
      }
    })
  );
}
async function startFront() {
  if (!window.FrontLines || !FieldB) return;
  frontMode = true;
  try {
    localStorage.setItem(FRONT_SLOT, saveKey);
  } catch (e) {}
  if (!MAP || !MAP.id.startsWith('tusk_')) await enterMap('tusk_mire', 'camp'); // FrontLines moves on to the front's zone
  window.FrontLines.begin(
    Object.assign(Object.create(folkApi), {
      fieldHero: (tx, ty) => fieldHero(tx, ty),
      fight: o => frontFight(o),
      root: () => el.root
    })
  );
}
// ── Test → 🎬 Cutscenes: watch any of the lecturers' second-errand cutscenes on demand ──
// (its own save slot, a random graduate the first time; ExploreColleges.preview sets up the errand)
const CUT_SLOT = 'wd-cut-slot';
const PIT_SLOT = 'wd-pit-slot'; // Test → 🪓 Walk the Pit reuses one save slot too
// ── Test → 🌿 The Briar: a kept year in song (maps/trial/briar.json) nine days after the Briar came, to walk ──
const BRIAR_SLOT = 'wd-briar-slot';
async function briarTrial() {
  if (!Briar_) return;
  if (!(quests.forest && quests.forest.canon) || !Briar_.stateOf(folkApi)) {
    const c = await (await fetch('maps/trial/briar.json', NC)).json();
    Object.assign((quests.forest = quests.forest || {}), { asked: true, canon: c });
    if (!quests.forest.S) quests.forest.S = { over: 'song' }; // the year is done, whoever asks
    if (!allies.some(a => a.key === 'sylvara'))
      folkApi.addAlly({ key: 'sylvara', wizard: true, name: 'Sylvara' });
    if (!allies.some(a => a.key === 'durin')) folkApi.addAlly({ key: 'durin', wizard: true, name: 'Durin' });
    Briar_.begin(folkApi);
    Briar_.run(folkApi, 9 * 1440, false);
  }
  if (!inWood()) await enterMap('elfhome', 'centre');
  Briar_.trial(folkApi);
}
// ── Test → 📕 The Ledger of Grudges: a finished hold (maps/trial/hold.json) and a grown Durin, to start his
// quest anywhere ──
const LEDGER_SLOT = 'wd-ledger-slot';
async function ledgerTrial() {
  if (!window.DurinQuest) return;
  if (!(quests.mine && quests.mine.canon)) {
    const c = await (await fetch('maps/trial/hold.json', NC)).json();
    Object.assign((quests.mine = quests.mine || {}), { asked: true, canon: c });
    for (const [key, name] of [
      ['durin', 'Durin'],
      ['sylvara', 'Sylvara']
    ])
      if (!allies.some(a => a.key === key)) folkApi.addAlly({ key, wizard: true, name });
    regard.durin = Math.max(3, regardOf('durin'));
  }
  if (!MAP || MAP.id !== 'anvilmoot') await enterMap('anvilmoot', 'gate');
  DurinQuest.trial(folkApi);
}
const CUT_ELEMS = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'];
const cutGo = {
  map: async id => {
    if (!MAP || MAP.id !== id) await enterMap(id);
    return !!MAP && MAP.id === id;
  },
  door: async tail => {
    if (!(await cutGo.map('wrenford'))) return false;
    const dr = doors.find(d => d.spec && String(d.spec.id).endsWith(tail));
    if (!dr) return false;
    roomSpec = Object.assign({}, dr.spec);
    await enterMap(roomSpec.id, 'door');
    await new Promise(r => setTimeout(r, 900)); // the room's people take their places
    return !!MAP && MAP.id === roomSpec.id;
  },
  clear: () => {
    actors.length = 0;
    crews.length = 0;
  },
  stand: (x, y) => {
    if (!blocked(x, y)) {
      wiz.x = x;
      wiz.y = y;
    }
    target = null;
  }
};
function cutsceneViewer() {
  const C = window.ExploreColleges;
  if (!C || !C.preview) return;
  sayFace = null;
  showDialog(
    '🎬 Cutscenes',
    "Pick a lecturer's second errand to watch its cutscenes. Nothing here touches a real game.",
    CUT_ELEMS.map(e => ({
      label: cap(e) + ': ' + C.ERRANDS2[e].name,
      fn: () => cutsceneKinds(e)
    })).concat([{ label: 'Close', fn: () => {} }])
  );
}
function cutsceneKinds(e) {
  const C = window.ExploreColleges,
    R = C.ERRANDS2[e];
  const play = kind => async () => {
    try {
      await C.preview(folkApi, cutGo, e, kind);
    } catch (err) {
      console.error(err);
      toast("That cutscene couldn't play: " + ((err && err.message) || err));
    }
    cutsceneKinds(e);
  };
  const kinds = [
    { label: '1 · Intro (entering the district)', fn: play('intro') },
    { label: '2 · Payoff' + (e === 'ice' ? ' (paid)' : ''), fn: play('payoff') }
  ];
  if (e === 'ice') kinds.push({ label: '2 · Payoff (stolen)', fn: play('stolen') });
  kinds.push(
    { label: '3 · Hand-in (Wrenford)', fn: play('handin') },
    { label: '◀ Other errands', fn: cutsceneViewer }
  );
  sayFace = null;
  showDialog('🎬 ' + R.name, R.where ? cap(R.where) + '.' : '', kinds);
}
// the set piece: Hollowmere's east bank. Echoes come down the lane from the north, the Ashwell crew up from
// the docks, and you're on the street with two of the Watch and Sylvara, who happened to be passing
async function startFieldTrial() {
  if (!FieldB || FieldB.active()) return;
  if (!MAP || MAP.id !== 'hollowmere') await enterMap('hollowmere', 'east');
  const key = wizKeys[wizIdx];
  vit[key] = maxHp(key);
  renderHp();
  const units = [
    fieldHero(43, 17),
    { key: 'soldier', level: 1, team: 'A', name: 'Sergeant Pell', tx: 42, ty: 16 },
    { key: 'archer', level: 1, team: 'A', name: 'Watchwoman Ivy', tx: 44, ty: 16 },
    { key: 'sylvara', wizard: true, team: 'A', tx: 44, ty: 18 },
    { key: 'echo_fire_weak', level: 1, team: 'B', name: 'Ember Apprentice', tx: 39, ty: 13 },
    { key: 'echo_fire_weak', level: 1, team: 'B', name: 'Ember Journeyman', tx: 40, ty: 12 },
    { key: 'echo_earth_strong', level: 0, team: 'B', tx: 39, ty: 11 },
    { key: 'halberdier', level: 1, team: 'C', name: 'Ashwell Bravo', tx: 35, ty: 16 },
    { key: 'archer', level: 1, team: 'C', name: 'Ashwell Bowman', tx: 34, ty: 17 },
    { key: 'zakkit', wizard: true, team: 'C', name: 'Zakkit, hired', tx: 35, ty: 18 }
  ];
  fieldStart({
    title: 'Battle in the Streets',
    intro:
      'Echoes down the lane, the Ashwell crew up from the docks, and you with the Watch and Sylvara. Three sides: everyone else is a foe.',
    units,
    cx: 39,
    cy: 15,
    onEnd: res => {
      fieldEnd(res, []);
    }
  });
}
