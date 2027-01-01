// The state of the game while you play: where you are, what is on the map, what you carry and who is with
// you. Most of it is saved (core/save.js).
'use strict';

// ── state ──
let atlases = [],
  rects = null,
  chars = null,
  wizKeys = [],
  wizIdx = 0,
  wizImg = null,
  world = null;
const mapCache = {};
let MAP = null,
  COLS = 0,
  ROWS = 0,
  WORLD_W = 0,
  WORLD_H = 0;
let ground = null,
  groundKind = null,
  objs = [],
  boxes = [],
  bridges = [],
  fireflies = [],
  embers = [],
  mini = null;
let built = false,
  running = false,
  busy = false,
  last = 0,
  saveT = 0;
let el = {},
  ctx = null,
  dark = null,
  dctx = null;
const wiz = { x: 0, y: 0, face: 1, walk: 0, moving: false };
const keys = new Set();
let target = null,
  stuckT = 0,
  near = null,
  nearLook = null,
  nearExit = null,
  exitArmed = false,
  dpr = 1,
  zoom = 1,
  baseZoom = 1,
  cam = { x: 0, y: 0 },
  vw = 0,
  vh = 0;
let PAL = '',
  fighters = {};
// ── what you carry (saved): money (in pennies, js/money.js), the backpack and belts, allies who follow you, rescues to report, rooms you changed, books read
// pack: the party's one backpack (PACK_SLOTS slots of {id, n}, stacking, no weights: the user doesn't want
// encumbrance); belt: your belt (BELT_SLOTS item ids or null), what you can drink in a fight. Each ally has
// their own `belt` on their entry in `allies`. Items are ITEMS (docs/potions-design.md, "Carrying").
let purse = 0,
  pack = [],
  belt = [],
  allies = [],
  waiting = [], // companions sent home: they wait there till you call them back (docs/companions-design.md)
  rescues = [],
  rooms = {},
  booksRead = [],
  roomSpec = null,
  doors = [],
  npcs = [],
  nearDoor = null,
  quests = {};
let found = new Set(),
  inked = null,
  inkStart = new Map(),
  spill = {},
  cleared = {},
  actors = [],
  grace = 0,
  crews = [],
  bandState = {},
  parley = null,
  clashes = [],
  visited = new Set(),
  saveOwner = null,
  saveKey = null,
  lastPlace = '',
  hero = null,
  magic = null,
  book = null, // your wizard's spell book: where its hide and Cleanse sit (null = the default)
  yearT = 0,
  creating = false,
  bagOpen = false,
  bagTab = 'party',
  invWho = -1, // the inventory's person: -1 you, else an index into allies
  invSel = null, // the slot picked up: {where:'pack'|'belt', i}
  invGive = false, // the Backpack tab: putting the picked-up item on a belt, waiting for a face
  bagRead = null,
  bagConfirm = null;
