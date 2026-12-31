// Armour (docs/armour-design.md): fighters against fighters, as they're dressed in fighters.json, and with their
// armour and piercing taken away; then checks of the rules themselves (exits 1 if one fails).
//
//   node tools/armour_sim.js [fights=300]
const { chromium } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..'),
  fights = +(process.argv[2] || 300);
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
(async () => {
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch(),
    page = await browser.newPage();
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto(`http://localhost:${server.address().port}/index.html`);
  await page.waitForFunction(() => Object.keys(CHAR_DEFS).length && Object.keys(FIGHTER_DEFS).length);
  const out = await page.evaluate(fights => {
    const lines = [],
      fails = [];
    const seat = (key, team, bare) => {
      if (!FIGHTER_DEFS[key]) return { key, cfg: mainCfg(key), team, human: false };
      const cfg = fighterCfg(key, 0);
      if (bare) {
        delete cfg.armour;
        cfg.phys = { atk: cfg.phys.atk };
      }
      return { key, cfg, team, human: false };
    };
    const run = (A, B, bare) => {
      let win = 0,
        draw = 0,
        rounds = 0,
        broke = 0;
      for (let i = 0; i < fights; i++) {
        const m = simMatchN(A.map(k => seat(k, 'A', bare)).concat(B.map(k => seat(k, 'B', bare))));
        if (m.winner === 'A' || m.winner === 'p1') win++;
        else if (m.winner !== 'B' && m.winner !== 'p2') draw++;
        rounds += m.rounds;
        PLAYERS.forEach(w => (broke += gs[w] && armourBrokeFor(w) ? 1 : 0));
      }
      const p = n => ((n / fights) * 100).toFixed(0).padStart(3) + '%';
      return `${p(win)} (${p(draw)} drawn) ${(rounds / fights).toFixed(1).padStart(5)} rounds${bare || A.length + B.length > 2 ? '' : `, broken ${p(broke / (A.length + B.length))} each`}`;
    };
    [
      ['soldier', 'soldier'],
      ['halberdier', 'halberdier'],
      ['knight', 'knight'],
      ['soldier', 'archer'],
      ['soldier', 'halberdier'],
      ['knight', 'halberdier'],
      ['knight', 'soldier,soldier'],
      ['knight', 'archer,archer'],
      ['soldier,archer', 'tusk_warrior,tusk_hunter'],
      ['soldier,halberdier', 'tusk_guard,tusk_hunter'],
      ['soldier,halberdier', 'hm_captain'],
      ['soldier,archer', 'hm_warden,hm_crossbow'],
      ['soldier,archer', 'deep_warden,deep_bolter'],
      ['deep_thane', 'knight'],
      ['mine_warrior', 'halberdier'],
      ['mine_warrior', 'xg_brawler'],
      ['orc_warboss', 'knight'],
      ['elf_talon,elf_talon', 'orc_bigun,orc'],
      ['xg_champion', 'soldier,soldier'],
      // a wizard among them (the Front Lines, the Arena's ladder)
      ['skadi,soldier', 'tusk_guard,tusk_hunter'],
      ['mary,halberdier', 'tusk_warrior,tusk_spear'],
      ['skadi,soldier', 'hm_captain,hm_crossbow'],
      ['mary,halberdier', 'deep_warden,deep_bolter'],
      ['skadi', 'xg_brawler,xg_berserker,xg_gladiator'],
      ['skadi', 'xg_champion,xg_brawler']
    ].forEach(([a, b]) =>
      lines.push(
        `${(a + ' v ' + b).padEnd(46)} bare ${run(a.split(','), b.split(','), true)}   armoured ${run(a.split(','), b.split(','))}`
      )
    );
    // ── the rules, one blow at a time ──
    const ok = (what, got, want) => {
      if (got !== want) fails.push(`${what}: got ${got}, wanted ${want}`);
    };
    const wasSim = simMode;
    simMode = true;
    const set = (key, change) => {
      const b = seat(key, 'B');
      Object.assign(b.cfg, change);
      setupSeats([seat('soldier', 'A'), b]);
      newState();
      dmgSource = 'p1';
      const a = effectsOf(gs.p2, 'armour')[0];
      if (a) a.breaks = 0;
      return a;
    };
    const hit = (dmg, kind, under) => {
      const was = gs.p2.hp;
      elemIncoming('p2', dmg, 'earth', '', '', true, null, true, 0, kind, under);
      return was - gs.p2.hp;
    };
    set('knight');
    ok('plate takes 5 off a blow', hit(9, 'physical'), 4);
    ok('and off the next', hit(9, 'physical'), 4);
    ok('at least 1 gets through', hit(3, 'physical'), 1);
    ok('a grapple goes under it', hit(3, 'physical', true), 3);
    ok('magic ignores it', hit(9, 'magic'), 9);
    gs.p1.cfg = Object.assign({}, gs.p1.cfg, { phys: { atk: 5, pierce: 2 } });
    ok('a mace pierces 2', hit(9, 'physical'), 6);
    gs.p1.cfg.phys = { atk: 5, pierce: 2, unwieldy: 1 };
    const swing = o =>
      strikeResolve('p1', 'p2', Object.assign({ power: 5, elem: 'earth', dmgKind: 'physical' }, o), {
        mult: 1,
        bonus: 0
      }).miss || 'hit';
    ok('a hammer can swing wide', swing({ melee: true }), 'wide');
    gs.p1.cfg.phys = { atk: 5 };
    ok('a sword never does', swing({ melee: true }), 'hit');
    const a = set('knight');
    gs.p2.effects.push({ type: 'skin', kind: 'buff', id: 'x', name: 'Steelhide', icon: '', hp: 20 });
    ok('Steelhide stacks: no damage', hit(9, 'physical'), 0);
    ok('and soaks only what the armour let through', skinOn(gs.p2).hp, 16);
    ok('Steelhide stops a grapple', hit(3, 'physical', true), 0);
    gs.p2.effects = gs.p2.effects.filter(e => e.type !== 'skin');
    a.breaks = 1;
    hit(9, 'physical');
    ok('it can break', armourBrokeFor('p2'), true);
    ok('broken, it stops nothing', hit(9, 'physical'), 9);
    ok('a wizard can cast bare', elemUnlearntIn('eldrin'), false);
    ok('but not in armour', elemUnlearntIn('eldrin', { armour: { kind: 'leather' } }), true);
    ok(
      'unless very special',
      elemUnlearntIn('eldrin', { armour: { kind: 'plate' }, castsInArmour: true }),
      false
    );
    set('knight', { armourBroken: true });
    ok('still broken next fight', hit(9, 'physical'), 9);
    function elemUnlearntIn(key, more) {
      const cfg = Object.assign({}, CHAR_DEFS[key], more);
      setupSeats([{ key, cfg, team: 'A' }, seat('soldier', 'B')]);
      newState();
      return !['damage', 'protect', 'dispel'].some(c => ELEMENTS.some(e => sectorOk('p1', c, e.id, 1)));
    }
    simMode = wasSim;
    setupSeats(null);
    return { lines, fails };
  }, fights);
  console.log(out.lines.join('\n'));
  console.log(out.fails.length ? '\nRULES BROKEN:\n' + out.fails.join('\n') : '\nrules: all well');
  await browser.close();
  server.close();
  process.exitCode = out.fails.length ? 1 : 0;
})();
