// The loading screen: a painting, a tip and a bar that moves with what has really been downloaded.
'use strict';

// ── loading screens: a painting (backgrounds/loading_<name>.jpg, 600×800, ~125 KB each, so they show at
// once), the place's name, a bar and a tip. Shown when Explore opens and whenever a map isn't cached yet
// or takes a moment to load; a revisit that loads at once is just the fade. The paintings are fetched
// in the background as soon as this script loads.
const LOADING_PICS = ['duel', 'wrenford', 'corvanthe', 'gleaners', 'wound', 'library', 'tabletop'];
const LOADING_MIN_MS = 900,
  LOADING_SLOW_MS = 150;
function loadingPicFor(id) {
  if (!id) return LOADING_PICS[(Math.random() * LOADING_PICS.length) | 0];
  if (id === 'wrenford') return Math.random() < 0.75 ? 'wrenford' : 'library';
  if (id === 'old_schools') return 'library';
  if (id === 'hollowmere' || id === 'corvanthe_road') return 'corvanthe';
  if (id === 'gilden') return Math.random() < 0.5 ? 'tabletop' : 'duel';
  if (INNER_MAPS.includes(id)) return 'wound';
  return Math.random() < 0.6 ? 'gleaners' : 'corvanthe'; // the outer sectors
}
const TIPS = [
  'Sellswords drink at every inn. A week’s wages buys a week’s steel.',
  'Damage beats Protection, Protection beats Dispel, Dispel beats Damage. Pick in secret, then both spells play out together.',
  'Each spell has its own glyphs. Watch the white glyphs rise, then tap them back in order before the timer runs out.',
  'The ring you cast from sets the strength: the inner ring is two glyphs, the outer ring four.',
  'A ward lasts until it runs out, but it wears a little every round.',
  "A strike in a ward's opposite element unravels it faster: Fire and Water, Air and Earth, Lightning and Ice, Arcane and Dark.",
  'Attack, Guard and Grapple cost no mana. A Guard blocks an Attack and hits back; a Grapple goes straight through a Guard.',
  'Wards stop magic, not blows. Against swords and arrows, Steelhide or a Guard serves you better.',
  'Meditate to skip your spell for +3 mana, but not two rounds running.',
  'A Seal keeps your ward from wearing, and a dispel must break the seal before it can touch the ward.',
  "Your wounds carry from fight to fight. Rest at an inn or a gleaners' camp to recover.",
  'Potions restore a good part of your HP. Drink them from the satchel (🎒 or I).',
  'Walk into the gold chevrons, or press the action button near them, to take a road out.',
  'Destroyed Echoes leave spill, the quintessence of their element. Widow Coyle buys it in Wrenford.',
  'An Echo shrugs off its own element and is torn apart by its opposite.',
  "Toll crews will let you pass for a few shillings. Hostile crews won't ask.",
  'Close in with 🔍, Z, the mouse wheel or a pinch to see people up close.',
  'Echoes sometimes stray across from the sector next door. Look at the colour before you charge in.',
  'Everything is magic, Earth included. Only blows, from fists, blades and arrows, get past a ward.',
  'The deeper you go toward the Wound, the stronger the Echoes and the richer the spill.',
  'A sealed ward takes two dispels: one for the seal, one for the ward.'
];
let loadingShownAt = 0;
// The bar is LoadBar's (js/load_bar.js): it moves with the bytes really downloaded and the figures
// really painted, stage by stage (plan: estimated bytes per stage, in the order they run). The
// estimates below only set how much of the bar each stage gets.
const ATLAS_EST = 520000,
  PALETTE_EST = 950000,
  MAP_EST = 33000,
  DATA_EST = 82000,
  CORE_EST = 2480000;
const NPC_FIG_EST = 500000,
  NPC_PAINT = 120000; // a painted townsfolk: its share of the figures, toppers and masks (measured); painting it
function sheetsEst(data) {
  // what a map still has to fetch: its sheets and palette not yet loaded
  const need = new Set(CORE_ATLASES.map(n => ATLAS_NAMES.indexOf(n)));
  for (const o of data.objects || []) {
    const q = rects[o[0]];
    if (q && q[4] < ATLAS_NAMES.length) need.add(q[4]);
  }
  for (const c of new Set((data.ground || []).join(''))) {
    const q = rects[GROUND_PIECE[c]];
    if (q) need.add(q[4]);
  }
  let n = 0;
  for (const i of need) if (!atlases[i]) n++;
  return n * ATLAS_EST + (data.palette && !palettesLoaded[data.palette] ? PALETTE_EST : 0) + 20000;
}
function showLoading(id, name, plan) {
  el.lPic.src = 'backgrounds/loading_' + loadingPicFor(id) + '.jpg';
  el.lName.textContent = name || MAP_NAMES[id] || '';
  el.lTip.textContent = TIPS[(Math.random() * TIPS.length) | 0];
  LoadBar.begin(el.lFill, plan || [MAP_EST, 4 * ATLAS_EST]);
  el.loading.classList.remove('out');
  el.loading.hidden = false;
  loadingShownAt = performance.now();
}
async function hideLoading() {
  if (el.loading.hidden) return;
  const wait = LOADING_MIN_MS - (performance.now() - loadingShownAt);
  await LoadBar.finish(180);
  if (wait > 0) await new Promise(r => setTimeout(r, wait));
  el.loading.classList.add('out');
  await new Promise(r => setTimeout(r, 300));
  el.loading.hidden = true;
  el.loading.classList.remove('out');
}
(function preloadLoading() {
  const go = () =>
    LOADING_PICS.forEach(n => {
      const i = new Image();
      i.src = 'backgrounds/loading_' + n + '.jpg';
    });
  if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 3000 });
  else setTimeout(go, 1000);
})();
