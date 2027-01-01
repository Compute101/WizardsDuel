// Small things everything in Explore uses: the words, sizes and speeds, and little helpers.
'use strict';

const dlg = Dialogue.book('explore'); // the words: dialogue/explore.md

const P = window.ExplorePieces;
const { T, PS } = P;
const WIZ_H = 62; // wizard drawn height, world px (a door is ~70 atlas px → ~43, shoulders reach the lintel)
const SPEED = 175; // world px / s
const FLEET_SPEED = 1.35; // the Fleetfoot elixir
const INSPECT_R = 46; // how close (to its footprint's edge) to stand to inspect something
const START = { map: 'wrenford', spawn: 'start' }; // a new game starts in Wrenford, the University town (the tutorial)
const FADE_MS = 280;
// the clock moves on (never back): a day goes by each time it passes midnight
function fwd(min) {
  const t = clock + min;
  days += Math.floor(t / 1440);
  clock = t % 1440;
}
const POTION_HEAL = 0.3,
  POTION_PRICE = { shop: Money.s(8), safehouse: Money.s(10), wayInn: Money.s(10) }, // in pennies
  MAX_ALLIES = 5; // you and five: a party of six, as in Baldur's Gate (the user's)
const imgCache = {};
function imgOf(src) {
  if (!imgCache[src]) {
    const i = new Image();
    i.src = src;
    imgCache[src] = i;
  }
  return imgCache[src];
}

const sizeOf = (kind, sc) => P.sizeOf(rects, kind, sc);
const overlap = P.overlap;
const inside = (px, py, b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const tileOf = (x, y) => ({ tx: Math.floor(x / T), ty: Math.floor(y / T) });

// ── the satchel: what you carry, who's with you, what you've found ──
const esc = t =>
  String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ═══ OPEN / CLOSE ══════════════════════════════════════════════════
function loadImage(src) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}
// Atlases load when a map needs them, not all at start: the names (rects) come from every sheet's
// small .json up front, but a sheet's image is fetched the first time a map uses one of its pieces
// (atlasesFor, from enterMap), and the maps next door are fetched in the background (prefetchAround).
// data files have no ?v= of their own: revalidate them, so a cached old copy never meets newer code
const NC = { cache: 'no-cache' };
const escHtml = t =>
  String(t == null ? '' : t).replace(
    /[&<>"]/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]
  );
