#!/usr/bin/env node
// Albra's companions side by side, early, mid and late in the game.
//   node tools/companion_sim.js [fights=200] [ai=normal]
// Your wizard (a plain made wizard: HP 48, atk 4, no signatures, knowing more each stage) and one companion,
// with what they'd know at that stage (their kit, then lessons: a third element and the outer rings by Elite,
// every ability by Champion; levels add HP as in Explore, exploreWizardCfg's `grow`), against two fighters of
// that stage's level. Played AI against AI on the battle-screen engine (simMatchN). Prints how often you win,
// how much HP you and the companion keep, and how much the companion adds over fighting alone.
'use strict';
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const { chromium } = require('playwright');
const per = +(process.argv[2] || 200),
  ai = process.argv[3] || 'normal';
const root = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css'
};
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const ALL = ['fire', 'air', 'lightning', 'arcane', 'water', 'earth', 'ice', 'dark'];
// a companion's kit (COMP_KITS in js/explore/party/companions.js) and the order they'd learn the rest
const COMPS = {
  sylvara: { elems: ['earth', 'air', 'water', 'ice'], sigs: ['heal', 'entangle', 'vinewhip'] },
  durin: { elems: ['earth', 'fire', 'ice', 'dark'], sigs: ['bedrock', 'stonesoul', 'rockfall'] },
  // Thessaly follows her set path (COMP_KITS.thessaly.path in js/explore/party/companions.js) and never learns the outer ring:
  // by stage, what she knows (Early: the Veil alone; Mid, 2 lessons: Timberhide and Siren's Song; Late,
  // 4 lessons: Enthral and Cleanse too). NOGLAM=1 leaves the Veil out, to compare.
  thessaly: {
    maxRings: 2,
    path: [
      { elems: ['arcane', 'water'], sigs: ['veil'] },
      { elems: ['arcane', 'water'], sigs: ['veil', 'control'], skin: true },
      { elems: ['arcane', 'water'], sigs: ['veil', 'control', 'enthral'], skin: true, cleanse: true },
      { elems: ['arcane', 'water'], sigs: ['veil', 'control', 'enthral'], skin: true, cleanse: true },
      { elems: ['arcane', 'water'], sigs: ['veil', 'control', 'enthral'], skin: true, cleanse: true }
    ]
  }
};
if (process.env.NOGLAM) COMPS.thessaly.path.forEach(p => (p.sigs = p.sigs.filter(id => id !== 'veil')));
// stage: the companion's level (SURVIVAL_LEVELS), what they know, what you know, and the foes
const STAGES = [
  {
    name: 'Early',
    lv: 0,
    elems: 2,
    rings: 2,
    sigs: 1,
    you: { elems: 2, rings: 2 },
    foes: [
      ['soldier', 0],
      ['archer', 0]
    ]
  },
  {
    name: 'Mid',
    lv: 2,
    elems: 3,
    rings: 3,
    sigs: 2,
    you: { elems: 5, rings: 3 },
    foes: [
      ['soldier', 2],
      ['halberdier', 2]
    ]
  },
  {
    name: 'Late',
    lv: 3,
    elems: 4,
    rings: 3,
    sigs: 3,
    you: { elems: 8, rings: 3 },
    foes: [
      ['knight', 3],
      ['halberdier', 3]
    ]
  },
  {
    name: 'Late (Echoes)',
    lv: 3,
    elems: 4,
    rings: 3,
    sigs: 3,
    you: { elems: 8, rings: 3 },
    foes: [
      ['echo_fire_strong', 1],
      ['echo_dark_strong', 2]
    ]
  },
  {
    // two rogue wizards (wizard foes see through Siren's Song by mage sight; Enthral is the answer)
    name: 'Late (Wizards)',
    lv: 3,
    elems: 4,
    rings: 3,
    sigs: 3,
    you: { elems: 8, rings: 3 },
    foes: [
      ['mal', 0, true],
      ['cinder', 0, true]
    ]
  }
];
(async () => {
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch(),
    page = await browser.newPage();
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://localhost:${server.address().port}/index.html`);
  await page.waitForFunction(() => Object.keys(CHAR_DEFS).length && Object.keys(FIGHTER_DEFS).length, null, {
    timeout: 60000
  });
  if (process.env.PRE) await page.evaluate(process.env.PRE);
  const out = await page.evaluate(
    ([COMPS, STAGES, ALL, per, ai]) => {
      const glyphs = Array.from({ length: 12 }, (_, i) => i);
      const base = CHAR_DEFS.aurelia;
      CHAR_DEFS.simhero = Object.assign({}, base, {
        name: 'HERO',
        hp: 48,
        phys: { atk: 4 },
        spells: [],
        loadout: {},
        forbidden: [],
        bodyguards: undefined
      });
      const youKnown = s => ({
        glyphs,
        elems: ALL.slice(0, s.you.elems),
        cats: ['damage', 'protect', 'dispel'],
        rings: s.you.rings,
        skin: s.lv >= 2,
        cleanse: s.lv >= 2
      });
      const compKnown = (c, s) => {
        if (c.path) {
          const p = c.path[STAGES.indexOf(s)];
          return {
            glyphs,
            elems: p.elems,
            cats: ['damage', 'protect', 'dispel'],
            rings: Math.min(s.rings, c.maxRings || 3),
            skin: !!p.skin,
            cleanse: !!p.cleanse,
            sigs: p.sigs.slice()
          };
        }
        return compKnown0(c, s);
      };
      const compKnown0 = (c, s) => ({
        glyphs,
        elems: c.elems.slice(0, s.elems),
        cats: ['damage', 'protect', 'dispel'],
        rings: s.rings,
        skin: false,
        cleanse: s.lv >= 3,
        sigs: c.sigs.slice(0, s.sigs).concat(c.extra || [])
      });
      const run = (s, comp) => {
        let won = 0,
          you = 0,
          mate = 0,
          rounds = 0,
          lost = 0,
          falls = 0;
        for (let i = 0; i < per; i++) {
          const allies = comp
            ? [{ key: comp, wizard: true, known: compKnown(COMPS[comp], s), grow: s.lv, comp: true }]
            : [];
          const seats = exploreSeats({
            wizKey: 'simhero',
            foes: s.foes.map(([key, level, wizard]) => ({ key, level, wizard })),
            allies,
            human: false
          });
          seats[0].cfg = Object.assign({}, CHAR_DEFS.simhero, { known: youKnown(s) });
          const r = simMatchN(seats, ai);
          if (r.winner === 'A') won++;
          rounds += r.rounds;
          you += Math.max(0, r.hp.p1) / gs.p1.maxHp;
          lost += gs.p1.maxHp - Math.max(0, r.hp.p1);
          if (comp) {
            mate += Math.max(0, r.hp.p2) / gs.p2.maxHp;
            lost += gs.p2.maxHp - Math.max(0, r.hp.p2);
            if (r.hp.p2 <= 0) falls++;
          }
        }
        return {
          win: won / per,
          you: you / per,
          mate: mate / per,
          rounds: rounds / per,
          lost: lost / per,
          falls: falls / per
        };
      };
      return STAGES.map(s => ({
        stage: s.name,
        solo: run(s, null),
        comps: Object.fromEntries(Object.keys(COMPS).map(k => [k, run(s, k)]))
      }));
    },
    [COMPS, STAGES, ALL, per, ai]
  );
  await browser.close();
  server.close();
  const pc = x => (100 * x).toFixed(0).padStart(4) + '%';
  console.log(
    `\nCompanions by stage (${per} fights each, AI ${ai}): win · your HP left · theirs · struck down · party HP lost · rounds\n`
  );
  for (const s of out) {
    console.log(`${s.stage}  (alone: win ${pc(s.solo.win)}, HP left ${pc(s.solo.you)})`);
    for (const [k, r] of Object.entries(s.comps))
      console.log(
        `  ${k.padEnd(9)} ${pc(r.win)} ${pc(r.you)} ${pc(r.mate)} ${pc(r.falls)} ${r.lost.toFixed(0).padStart(5)}  ${r.rounds.toFixed(1).padStart(5)}   adds ${(
          100 *
          (r.win - s.solo.win)
        ).toFixed(0)} pts`
      );
  }
})();
