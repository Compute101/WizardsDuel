// QA: the Delve's screen. node tools/qa/mine_ui.js [width] [height] (default a phone, 360 650; try 320 500 and
// 1280 800). Opens every menu, panel, card and Delvepedia page: any button off the screen with no way to scroll to
// it, a dead Delvepedia link or a build tool that marks nothing fails it. Screenshots in QA_OUT/shots.
const { launch, boot } = require('./serve.js');
const O = require('path').join(require('./serve.js').OUT, 'shots');
let bad = 0;
(async () => {
  const w = +process.argv[2] || 360,
    h = +process.argv[3] || 650,
    ph = w < 761;
  const { b, page, errs, missing } = await launch({
    viewport: { width: w, height: h },
    ctx: ph ? { hasTouch: true, isMobile: true } : {}
  });
  await boot(page);
  page.setDefaultTimeout(5000);
  let n = 0;
  const shot = async k => {
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${O}/mine_${w}_${n++}_${k}.png` });
    // every shown button must be on screen, or inside something that scrolls
    const off = await page.evaluate(() =>
      [...document.querySelectorAll('#mn-screen button')]
        .filter(b => {
          const r = b.getBoundingClientRect();
          if (!r.width) return false;
          if (document.querySelector('#mn-modal:not([hidden])') && !b.closest('#mn-card')) return false;
          const sc = b.closest('.mn-menu,.mn-panel,.mn-sel,.mn-card');
          const q = sc ? sc.getBoundingClientRect() : null;
          if (q && (q.top < -1 || q.bottom > innerHeight + 1 || q.left < -1 || q.right > innerWidth + 1))
            return true;
          if (sc) return r.left < q.left - 1 || r.right > q.right + 1;
          return r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1;
        })
        .map(b => b.textContent)
    );
    if (off.length) {
      bad++;
      console.log('OFF SCREEN', k, off);
    }
  };
  const c = s => page.click(s);
  await page.evaluate(() => Mine.open());
  await page.waitForTimeout(700);
  await shot('welcome');
  await c('#mn-ok');
  await shot('start');
  await c('[data-tool=room]');
  await shot('room');
  await c('[data-group=living]');
  await shot('living');
  await c('[data-group=work]');
  await c('[data-pick="room:workshop"]');
  await shot('hint');
  await c('[data-tool=build]');
  await shot('build');
  await c('[data-pick=wooddoor]');
  await page.evaluate(() => {
    const S = Mine._state();
    for (let y = 8; y < 12; y++)
      for (let x = 6; x < 12; x++) {
        const t = S.tiles[y * 36 + x];
        t.k = 'f';
        t.s = true;
        t.o = '';
        t.d = false;
      }
    S.rooms.length || MineEngine.designate(S, 'room:bedroom', 6, 8, 11, 10);
    Mine._select({ kind: 'room', id: S.rooms[0].id });
  });
  await shot('roomcard');
  await c('#mn-sel [data-pedia]');
  await shot('pedia_room');
  await c('.mn-see [data-pedia]');
  await shot('pedia_stars');
  await c('#mn-pedia-back');
  await c('#mn-pedia-back');
  await shot('pedia_cat');
  await c('#mn-pedia-back');
  await shot('pedia_home');
  await page.fill('#mn-find', 'water');
  await shot('search');
  await c('#mn-pedia-x');
  await c('#mn-selx');
  for (const t of ['crew', 'ledger', 'quota', 'letters', 'eye', 'log']) {
    await c(`[data-tab=${t}]`);
    await shot(t);
  }
  await c('#mn-stock');
  await shot('stores');
  await c('#mn-pedia-x');
  await c('#mn-more');
  await shot('more');
  await c('#mn-music');
  await c('#mn-sfx');
  await c('#mn-ok');
  await c('[data-tab=eye]');
  if (!(await page.isVisible('#mn-eye-show'))) await c('[data-tab=eye]');
  await c('#mn-eye-show');
  await shot('eyeon');
  await c('#mn-eye');
  await page.evaluate(() => Mine._select({ kind: 'durin' }));
  await shot('durin');
  await page.evaluate(() => Mine._select({ kind: 'dwarf', id: Mine._state().dwarves[0].id }));
  await shot('dwarf');
  // tools that once marked nothing: tap a dug floor tile with each
  await c('#mn-selx');
  for (const [k, want] of [
    ['wooddoor', 'wooddoor'],
    ['prop', 'prop'],
    ['drain', 'drain']
  ]) {
    await page.evaluate(() => {
      const S = Mine._state();
      S.tiles.forEach(t => (t.b = ''));
    });
    await c('[data-tool=build]');
    await c(`[data-pick=${k}]`);
    await page.waitForTimeout(100);
    const bx = await page.locator('#mn-cv').boundingBox();
    const top = await page.evaluate(() => document.getElementById('mn-tools').getBoundingClientRect().top);
    await page.mouse.move(bx.x + 70, bx.y + 60);
    await page.mouse.down();
    await page.mouse.move(bx.x + bx.width - 10, top - 10, { steps: 4 });
    await page.mouse.up();
    const n = await page.evaluate(b => Mine._state().tiles.filter(t => t.b === b).length, want);
    if (!n) {
      bad++;
      console.log('NOTHING MARKED', k);
    }
    if (k === 'prop') await shot('prop');
  }
  // every pedia link leads somewhere
  const [pages, wrong] = await page.evaluate(() => {
    const P = DelvePedia.pages(MineEngine),
      bad = [];
    P.forEach(p => {
      if (!p.html || /undefined|NaN/.test(p.html)) bad.push(p.id);
      (p.see || []).forEach(k => {
        if (!P.some(q => q.id === k) && k !== 'patterns' && k !== 'rooms') bad.push(p.id + '>' + k);
      });
    });
    P.forEach(p => Mine._pedia(p.id));
    Mine._pedia('patterns');
    return [P.length, bad];
  });
  if (wrong.length) {
    bad++;
    console.log('PEDIA', wrong);
  }
  await shot('patterns');
  await c('#mn-pedia-x');
  // who sleeps where: from a dwarf's card to their room's, and back
  const name = await page.evaluate(() => {
    const S = Mine._state(),
      r = S.rooms.find(q => q.type === 'bedroom'),
      i = S.tiles.findIndex(t => t.r === r.id && t.fu === 'bed'),
      d = S.dwarves[1];
    S.tiles[i].fb = true;
    d.bed = i;
    Mine._select({ kind: 'dwarf', id: d.id });
    return d.name;
  });
  await shot('bed_dwarf');
  await c('#mn-sel [data-bedroom]');
  await shot('bed_room');
  const inRoom = await page.textContent('#mn-sel .mn-beds');
  await c('#mn-sel [data-dw]');
  if (!inRoom.includes(name) || !(await page.textContent('#mn-sel')).includes('their own bedroom')) {
    bad++;
    console.log('BEDS', name, inRoom);
  }
  await c('#mn-selx');
  const crewUp = () => page.evaluate(() => !!document.querySelector('#mn-panel .mn-list')?.offsetHeight);
  if (!(await crewUp())) await c('[data-tab=crew]');
  await shot('bed_crew');
  if (ph) await c('[data-tab=crew]');
  // a guard post: from the warrior's card to a tap on the map; the levy; a thief; the difficulty by age
  const at = await page.evaluate(() => {
    const S = Mine._state(),
      w = S.dwarves[1];
    for (let x = 3; x < 12; x++) Object.assign(S.tiles[12 * 36 + x], { k: 'f', s: true, o: '', d: false }); // a way in
    MineEngine.draft(S, w.id, true);
    S.levy = { want: { capwood: 4, copper: 12 }, due: S.t + 300 };
    Mine._select({ kind: 'dwarf', id: w.id });
    return { hard: S.hard, id: w.id };
  });
  await shot('warrior');
  await c('#mn-sel [data-post]');
  await shot('posting');
  // a tool calls it off; then again, and a tap on floor that's in sight
  await c('[data-tool=look]');
  const off = await page.evaluate(() => !document.querySelector('#mn-hint').textContent.includes('guard'));
  await page.evaluate(id => Mine._select({ kind: 'dwarf', id }), at.id);
  await c('#mn-sel [data-post]');
  await page.waitForTimeout(300);
  const spot = await page.evaluate(() => {
    const v = Mine._view(),
      cv = document.querySelector('#mn-map canvas'),
      r = cv.getBoundingClientRect();
    for (let y = 11; y >= 8; y--)
      for (let x = 6; x < 12; x++) {
        const p = { x: r.left + v.ox + (x + 0.5) * v.ts, y: r.top + v.oy + (y + 0.5) * v.ts, i: y * 36 + x };
        if (document.elementFromPoint(p.x, p.y) === cv) return p;
      }
  });
  await page.mouse.click(spot.x, spot.y);
  await page.evaluate(() => {
    const S = Mine._state(),
      g = S.gate[0];
    S.foes.push({ id: 9999, kind: 'goblin', x: 2, y: (g / 36) | 0, hp: 14, max: 20, path: [], state: 'awake', victims: [], repath: 9, idleT: 0, loot: { kind: 'gems', n: 3 } }); // prettier-ignore
    Mine._select({ kind: 'foe', id: 9999 });
  });
  await shot('goblin');
  await c('#mn-selx');
  const quotaUp = () => page.evaluate(() => !!document.querySelector('#mn-levy')?.offsetHeight);
  if (!(await quotaUp())) await c('[data-tab=quota]');
  await shot('levy');
  if (ph) await c('[data-tab=quota]');
  const rules = await page.evaluate(i => {
    const S = Mine._state();
    S.foes = S.foes.filter(f => f.id !== 9999);
    S.levy = null;
    const posted = S.dwarves.some(d => d.post === i);
    const was = Profiles.ageOf;
    Profiles.ageOf = () => 9;
    const child = Mine._hardNow();
    Profiles.ageOf = () => 40;
    const adult = Mine._hardNow();
    Profiles.ageOf = was;
    return { posted, child, adult };
  }, spot.i);
  if (!at.hard || !off || !rules.posted || rules.child || !rules.adult) {
    bad++;
    console.log('HARD', at, rules);
  }
  await c('#mn-more');
  await shot('difficulty');
  await c('#mn-ok');
  // the flood's box can be put aside and opened again
  await page.evaluate(() => {
    const S = Mine._state();
    MineEngine._breach(S, S.pockets[0].id, S.pockets[0].cells[0]);
  });
  await page.waitForTimeout(700);
  await shot('flood');
  const openOf = () =>
    page.evaluate(() => !!document.querySelector('#mn-alert:not([hidden]) #mn-durin-says'));
  const was = await openOf();
  await page.evaluate(() => document.querySelector('#mn-alert-x').click());
  await page.waitForTimeout(500);
  await shot('flood_shut');
  const shut = !(await openOf());
  await page.evaluate(() => document.querySelector('#mn-alert-open').click());
  if (!was || !shut || !(await openOf())) {
    bad++;
    console.log('THE FLOOD BOX', { was, shut });
  }
  await page.evaluate(() => document.querySelector('#mn-alert-x').click());
  await b.close();
  console.log(
    `${w}x${h}: ${n} screens, ${pages} Delvepedia pages, ${bad} problems, ${errs.length} errors`,
    errs,
    [...missing]
  );
  process.exit(bad || errs.length ? 1 : 0);
})();
