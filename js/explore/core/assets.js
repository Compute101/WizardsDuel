// Loading tileset pictures (atlases and palettes) as a map needs them.
'use strict';

// ═══ TRAVEL ════════════════════════════════════════════════════════
// a sector's recoloured atlas (sprites/ruins/sector_<palette>), loaded the first time you go there
const palettesLoaded = {};
async function loadPalette(pal) {
  if (!pal || palettesLoaded[pal]) return;
  const [img, rj] = await Promise.all([
    LoadBar.image('sprites/ruins/sector_' + pal + '.png', PALETTE_EST),
    LoadBar.json('sprites/ruins/sector_' + pal + '.json', NC)
  ]);
  const i = atlases.length;
  atlases.push(img);
  for (const k in rj) rects[k] = [...rj[k], i];
  palettesLoaded[pal] = true;
}
// CORE sheets are the ground and the loot every map and the satchel use.
const ATLAS_NAMES = [
  'ruins',
  'ruins2',
  'ruins3',
  'ruins4',
  'ruins5',
  'ruins6',
  'ruins7',
  'ruins8',
  'ruins9',
  'ruins10',
  'ruins11',
  'ruins12',
  'ruins13',
  'ruins14',
  'ruins15',
  'ruins16',
  'ruins17',
  'ruins18',
  'ruins19',
  'ruins20',
  'ruins21',
  'ruins22',
  'ruins23',
  'ruins24',
  'ruins25',
  'ruins26',
  'ruins27',
  'ruins28',
  'ruins29',
  'ruins30',
  'ruins31',
  'ruins32',
  'ruins33',
  'ruins34',
  'ruins42',
  'ruins43',
  'ruins44',
  'ruins45',
  'ruins46',
  'ruins47',
  'ruins35',
  'ruins37',
  'ruins38',
  'ruins40',
  'ruins39',
  'ruins41',
  'ruins48',
  'ruins52',
  'ruins53',
  'ruins56', // the Delve's loose goods and its diggings
  'ruins57',
  'ruins49',
  'ruins36',
  'ruins50',
  'ruins51',
  'briar' // the Briar's stand-ins (tools/make_briar_placeholders.py), until sheet 55
];
const CORE_ATLASES = ['ruins', 'ruins2', 'ruins3', 'ruins13'];
const atlasLoading = {};
function loadAtlas(i) {
  if (!atlasLoading[i])
    atlasLoading[i] = LoadBar.image('sprites/ruins/' + ATLAS_NAMES[i] + '.png', ATLAS_EST).then(img => {
      atlases[i] = img;
      quarterCache.clear();
      return img;
    });
  return atlasLoading[i];
}
// the sheets a map draws from: its pieces' and its ground's (the ground letters that aren't on a core sheet)
const GROUND_PIECE = {
  L: 'elfFloor',
  J: 'elfGrass',
  Y: 'tr_elfpath_11',
  g: 'tr_granite_11',
  n: 'tr_snowrock_11',
  m: 'tr_mpath_11',
  S: 'tr_snow_11',
  F: 'tr_flood_11',
  X: 'tr_wound_21',
  w: 'floorWood1',
  l: 'floorFlag1',
  y: 'floorTerra1',
  b: 'floorBroken1',
  u: 'floorSewer',
  q: 'sewerChannel',
  h: 'amFloor',
  j: 'amFloorKnot',
  k: 'amFloorKnot',
  U: 'xgMud',
  Z: 'xgMarsh',
  r: 'dvFloorRough',
  s: 'dvFloorSoil',
  t: 'dvWater',
  x: 'dvMagma1'
};
const BIG_FLOORS = ['amFloor', 'amFloorKnot'];
function atlasesFor(data) {
  const need = new Set(CORE_ATLASES.map(n => ATLAS_NAMES.indexOf(n)));
  for (const o of data.objects || []) {
    const q = rects[o[0]];
    if (q && q[4] < ATLAS_NAMES.length) need.add(q[4]);
  }
  if ((data.decor || []).some(d => d.type === 'town'))
    for (const k of HomeArt.TOWN) if (rects[k]) need.add(rects[k][4]);
  const letters = new Set((data.ground || []).join(''));
  for (const c of letters) {
    const q = rects[GROUND_PIECE[c]];
    if (q) need.add(q[4]);
  }
  return Promise.all([...need].map(loadAtlas));
}
// while you walk about, quietly fetch the maps your exits lead to and their sheets
function prefetchAround(data) {
  if (!data || data.interior) return;
  const ids = [...new Set((data.exits || []).map(e => e.to && e.to.map).filter(Boolean))];
  const go = () =>
    ids.forEach(id =>
      getMap(id)
        .then(d => {
          atlasesFor(d);
          if (d.palette) loadPalette(d.palette);
        })
        .catch(() => {})
    );
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 });
  else setTimeout(go, 1500);
}
