// QA: the Mainland's chart and the crossing (maps/world_mainland.json, js/explore_sea.js, `board` in js/explore.js):
//   node tools/qa/mainland.js [voyage|trial] [phone]   (no part named: both at once)
//   the data: every town on dry land and joined by road or passage, no two names on top of each other;
//   the ordinary game: only the Red Wallow and Brassmouth can be sailed to, companions and horse see you off and meet you;
//   the trial (Test → The Mainland): a road with nights on it, a voyage out and home, every happening at sea and
//   aloft, a save in mid-voyage.
// Screenshots (main_*.png) go to QA_OUT/shots.
const { launch, boot, OUT } = require('./serve');
const path = require('path'),
  fs = require('fs');
const part = process.argv.find(a => /^(voyage|trial)$/.test(a));
if (!part) {
  const { spawn } = require('child_process');
  const run = q =>
    new Promise(done => {
      const c = spawn(process.execPath, [__filename, q, ...process.argv.slice(2)]);
      let out = '';
      c.stdout.on('data', d => (out += d));
      c.stderr.on('data', d => (out += d));
      c.on('close', code => done(console.log(`── ${q} ──\n${out.trim()}`) || code));
    });
  Promise.all(['voyage', 'trial'].map(run)).then(c => process.exit(c.some(Boolean) ? 1 : 0));
} else
  (async () => {
    const phone = process.argv.includes('phone');
    const { b, page, errs, missing } = await launch(
      phone ? { viewport: { width: 390, height: 780 } } : undefined
    );
    page.setDefaultTimeout(40000);
    const bad = [];
    const check = (ok, what) => {
      console.log((ok ? '✓ ' : '✗ ') + what);
      if (!ok) bad.push(what);
    };
    const shot = n =>
      page.screenshot({ path: path.join(OUT, 'shots', `main_${phone ? 'ph_' : ''}${n}.png`) });
    const ev = (f, a) => page.evaluate(f, a);
    const W = JSON.parse(fs.readFileSync(path.join(__dirname, '../../maps/world_mainland.json'), 'utf8'));

    // ── the data ──
    const inPoly = (x, y, P) => {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++)
        if (
          P[i][1] > y !== P[j][1] > y &&
          x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
        )
          c = !c;
      return c;
    };
    const F = W.features,
      dry = l =>
        F.lands.filter(p => inPoly(l.x, l.y, p)).length % 2 && !F.waters.some(p => inPoly(l.x, l.y, p));
    const wet = W.locations.filter(l => !dry(l));
    check(!wet.length, 'every place is on dry land ' + wet.map(l => l.name));
    const towns = W.locations.filter(l => !l.between);
    const seen = new Set(['gilden@']);
    for (let grew = true; grew; ) {
      grew = false;
      for (const [x, y] of W.roads.concat(W.lanes.map(l => [l.a, l.b])))
        if (seen.has(x) !== seen.has(y)) (seen.add(x).add(y), (grew = true));
    }
    check(
      W.locations.every(l => seen.has(l.id)),
      'every place can be got to ' + W.locations.filter(l => !seen.has(l.id)).map(l => l.name)
    );
    const box = towns.map(l => {
      const w = l.name.length * 5 + 2,
        x = l.x + (l.labelDx || 0),
        y = l.y + (l.labelDy == null ? 30 : l.labelDy);
      return [l.name, x - w, x + w, y - 10, y + 10];
    });
    const over = [];
    box.forEach((p, i) =>
      box
        .slice(i + 1)
        .forEach(
          q => p[1] < q[2] && q[1] < p[2] && p[3] < q[4] && q[3] < p[4] && over.push(p[0] + ' / ' + q[0])
        )
    );
    check(!over.length, 'no two names collide ' + over);

    // ── the ordinary game ──
    await boot(page);
    await ev(() => Profiles.setActive(Profiles.create('Tester', 1980, 1).profile.id));
    await ev(() => Explore.open({ random: true }));
    const calm = () =>
      page.waitForFunction(() => Explore._folk && Explore._mapId() && Explore._folk().calm());
    await calm();
    await ev(() => (window.A = Explore._folk()));
    await ev(async () => {
      Explore._purse(9600);
      Explore._horse({ name: 'Bramble' });
      await Explore.enterMap('gilden', 'quay');
      A.addAlly({ key: 'sylvara', name: 'Sylvara', wizard: true });
      A.addAlly({ key: 'red_tusk', name: 'The Red Tusk', base: 'xg_champion' });
    });
    await calm();
    const until = async f => {
      for (let i = 0; i < 260; i++) {
        if (await ev(f)) return true;
        if (await ev(() => !!FieldBattle.active())) i -= 0.7; // a fight takes as long as it takes
        await answer();
        await page.waitForTimeout(200);
      }
      return false;
    };
    const answer = () =>
      ev(() => {
        if (window.FieldBattle && FieldBattle.active()) {
          FieldBattle._auto();
          FieldBattle._speed(12);
          return;
        }
        const seen = q => [...document.querySelectorAll(q)].find(x => x.offsetParent && !x.disabled);
        const over = seen('#overlay button') || seen('.ex-say button');
        if (over) over.click();
        else if (seen('.ex-say')) seen('.ex-say').click();
      });
    if (part === 'voyage') {
      const open = await ev(() =>
        ['hale', 'brass', 'kold', 'loop3', 'loop6', 'pitboat'].filter(l => A.laneOpen(l))
      );
      check(
        open.join() === 'brass,pitboat',
        'the pit-boat and the Brassmouth packet sail in the ordinary game: ' + open
      );
      await ev(() => {
        Explore._world('look');
        Explore._turn();
      });
      await page.waitForTimeout(6000);
      await shot('ordinary');
      check((await ev(() => Explore._worldName())) === 'The Mainland', 'the chart turns to the Mainland');
      await page.click('#ex-world-close');
      await ev(() => A.board('hale', 'gilden@', 0)); // (a passage the offices wouldn't sell yet: to test leaving)
      await page.waitForTimeout(700);
      await shot('aboard');
      const p1 = await ev(
        () =>
          A.allies()
            .map(a => a.key)
            .join() +
          ' ' +
          (A.horse() ? 'horse' : 'no horse')
      );
      check(p1 === 'red_tusk no horse', 'Sylvara and the horse stay in Albra, the Red Tusk comes: ' + p1);
      // a reload in mid-voyage carries on
      await ev(() => Explore._save && Explore._save());
      await page.reload();
      await page.waitForFunction(() => window.Explore && typeof Profiles !== 'undefined');
      await page.waitForTimeout(800);
      await ev(() => Explore.open({}));
      await page.waitForFunction(() => Explore._folk && Explore._trip());
      await ev(() => (window.A = Explore._folk()));
      check((await ev(() => Explore._trip().lane)) === 'hale', 'a reload in mid-voyage picks the voyage up');
      check(
        await until(() => !Explore._trip() && Explore._worldName() === 'The Mainland'),
        'she lands at Halemouth'
      );
      await page.waitForTimeout(300);
      await shot('halemouth');
      await ev(() => A.board('hale', 'halemouth', 0));
      check(await until(() => !Explore._trip() && Explore._mapId() === 'gilden'), 'and home again to Gilden');
      const p2 = await ev(
        () =>
          A.allies()
            .map(a => a.key)
            .sort()
            .join() +
          ' ' +
          (A.horse() ? 'horse' : 'no horse')
      );
      check(p2 === 'red_tusk,sylvara horse', 'Sylvara and the horse are on the quay: ' + p2);
    } else {
      // ── the trial ──
      await until(() => A.calm());
      await ev(() => {
        A.quest('sea').trial = 1;
        A.board('pitboat', 'gilden@', 180);
      });
      check(
        await until(() => !Explore._trip() && Explore._mapId() === 'xangar_pit'),
        'the pit-boat crosses in a night'
      );
      await until(() => A.calm());
      await ev(() => {
        Explore._world('travel');
        Explore._pick('grukmoot');
      });
      await page.waitForTimeout(500);
      await shot('road');
      await page.click('#ex-wp-go');
      check(
        await until(() => !Explore._trip() && Explore._at() === 'grukmoot'),
        'by road to Grukmoot, sleeping on the way'
      );
      console.log(
        '  ' +
          (await ev(() =>
            JSON.stringify({
              at: Explore._at(),
              trip: Explore._trip(),
              map: Explore._mapId(),
              fight: !!FieldBattle.active(),
              say: ([...document.querySelectorAll('.ex-say')].find(x => x.offsetParent) || {}).textContent
            })
          ))
      );
      console.log('  awake ' + (await ev(() => Math.round(Explore._awake().awake / 60))) + ' h');
      await ev(() => Explore._pick('gimbal'));
      await page.waitForTimeout(300);
      await shot('grukmoot');
      // a storm: you calm it with Water or Air, ward the ship without, or sit it out; landed and missed
      const storms = await ev(async () => {
        const out = [],
          real = { magic: A.magic, homeElem: A.homeElem, practise: A.practise },
          cats = ['damage', 'protect', 'dispel'];
        let cast = '',
          land = true;
        A.practise = async o => ((cast = o.cat + ' ' + o.elem), land);
        const click = async () => {
          const b = document.querySelector('.ex-say button:not([disabled])');
          if (b) b.click();
          await new Promise(r => setTimeout(r, 80));
        };
        const trials = [];
        for (const id of ['hale', 'loop3'])
          for (const elems of [['water'], ['fire', 'air'], ['fire'], []]) trials.push([id, 'storm', elems]);
        for (const id of ['hale', 'loop3'])
          for (const elems of [['fire', 'lightning'], ['ice', 'earth'], ['ice']])
            trials.push([id, 'lightning', elems]);
        const glass = A.spillOf('lightning');
        for (const [id, kind, elems] of trials)
          for (land of elems.length ? [true, false] : [true]) {
            A.magic = () => ({ elems, cats: elems.length ? cats : [], rings: 3 });
            A.homeElem = () => elems[0];
            cast = '';
            let late = null;
            const L = ExploreSea.laneById(Explore._worldData(), id);
            ExploreSea.present(A, { lane: L }, { kind }, { done: n => (late = n) });
            for (let i = 0; i < 30 && late == null; i++) await click();
            out.push((cast || 'nothing') + ' ' + late);
          }
        Object.assign(A, real);
        out.push('stormglass ' + (A.spillOf('lightning') - glass));
        return out.join(', ');
      });
      check(
        storms ===
          'dispel water 0, dispel water 5, dispel air 0, dispel air 5, protect fire 0, protect fire 5, nothing 5, ' +
            'protect water 0, protect water 5, dispel air 0, dispel air 5, protect fire 0, protect fire 5, nothing 5, ' +
            'protect lightning 0, protect lightning 5, protect earth 2, protect earth 5, nothing 5, nothing 5, ' +
            'protect lightning 0, protect lightning 5, protect earth 2, protect earth 5, nothing 5, nothing 5, stormglass 2',
        'storms: ' + storms
      );
      // every happening, said and closed
      const all = await ev(async () => {
        const S = ExploreSea,
          W = Explore._worldData(),
          out = [];
        for (const [lane, kinds] of [
          ['hale', ['dolphins', 'cook', 'song', 'bottle', 'wreck', 'storm', 'lightning', 'varg']],
          ['loop3', ['tea', 'geese', 'clouds', 'ice', 'hammock', 'storm', 'lightning']]
        ])
          for (const kind of kinds) {
            let done = false;
            S.present(
              A,
              { lane: S.laneById(W, lane) },
              { kind },
              { done: () => (done = true), lost: () => (done = true) }
            );
            for (let i = 0; i < 30 && !done; i++) {
              const bs = [...document.querySelectorAll('.ex-say button:not([disabled])')];
              const b = bs[0]; // (varg: pay the toll)
              if (b) b.click();
              await new Promise(r => setTimeout(r, 60));
            }
            if (!done) out.push(kind);
          }
        return out;
      });
      check(!all.length, 'everything that can happen on a voyage ends ' + all);
    }
    if (errs.length) bad.push('errors');
    console.log('errors:', errs.slice(0, 5), 'missing:', [...missing].slice(0, 5));
    await b.close();
    process.exit(bad.length ? 1 : 0);
  })();
