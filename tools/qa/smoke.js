// QA: does the game start? Plays the first minutes the way a new player does, with real clicks:
//   node tools/qa/smoke.js
//   1. the splash's Play, a new profile, the title screen
//   2. ✨ New Game: the wizard creator, the introduction, and a walk in Wrenford
//   3. 🧪 Test → 🎲 Random Graduate (the button only shows for the profile called Kevvers), and a walk
//   4. the same page loaded again: 📖 Load Game brings the first wizard back
// Fails on any page error, console error, missing file or step that doesn't happen. Screenshots and
// smoke.json go to QA_OUT. Run on every pull request by .github/workflows/checks.yml.
const { launch, OUT } = require('./serve');
const fs = require('fs'),
  path = require('path');
const STEP_MS = 60000;

(async () => {
  const { b, page, errs, missing } = await launch();
  page.setDefaultTimeout(STEP_MS);
  const steps = [];
  let at = 'start';
  const step = async (name, fn) => {
    at = name;
    const t0 = Date.now();
    await fn();
    steps.push(name);
    await page.screenshot({ path: path.join(OUT, 'shots', `smoke${steps.length}.png`) });
    console.log(`✓ ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  };
  const shown = id => page.waitForSelector(`#${id}.active`);
  const inWrenford = () =>
    page.waitForFunction(() => {
      // (offsetParent is no use here: both are position: fixed)
      const seen = x => !!x && x.getClientRects().length > 0;
      let id = null;
      try {
        id = Explore._mapId();
      } catch (e) {} // no map yet
      return (
        seen(document.getElementById('explore-screen')) &&
        id === 'wrenford' &&
        !seen(document.getElementById('ex-loading'))
      );
    });
  // hold a key till the wizard has moved: one way or another must be open
  const walk = async () => {
    const pos = () => page.evaluate(() => Explore._wiz());
    const from = await pos();
    for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) {
      await page.keyboard.down(k);
      await page.waitForTimeout(700);
      await page.keyboard.up(k);
      const to = await pos();
      if (Math.hypot(to.x - from.x, to.y - from.y) > 20) return;
    }
    throw new Error('the wizard never moved');
  };
  const go = async () => {
    await page.goto('http://wd.local/');
    await page.click('#btn-splash-play');
    await shown('title-screen');
  };

  let failure = null;
  try {
    await step('splash, a new profile, title screen', async () => {
      await go();
      await page.fill('#pf-new-name', 'Kevvers');
      await page.selectOption('#pf-new-m', '6');
      await page.selectOption('#pf-new-y', '1990');
      await page.click('#pf-new-form button[type=submit]');
      await page.click('#profile-overlay button:text-is("Done")');
      await page.waitForSelector('#profile-overlay', { state: 'hidden' });
    });
    let name;
    await step('New Game: a wizard made, the introduction, Wrenford', async () => {
      await page.click('#btn-new-game');
      await page.click('.hc-rand');
      await page.click('.hc-go');
      await page.click('.xi-skip');
      await inWrenford();
      name = await page.evaluate(() => Explore._hero().name);
      await walk();
    });
    await step('Random Graduate in Wrenford', async () => {
      await page.evaluate(() => Explore.close());
      await shown('title-screen');
      await page.click('#btn-test');
      await page.click('#btn-random-grad');
      await page.waitForFunction(() => Explore._magic() && Explore._magic().grad);
      await inWrenford();
      await walk();
    });
    await step('Load Game after a reload', async () => {
      await go();
      await page.click('#btn-load-game');
      await page.locator('#load-overlay .ld-row', { hasText: name }).first().click();
      await inWrenford();
      const got = await page.evaluate(() => Explore._hero().name);
      if (got !== name) throw new Error(`loaded ${got}, not ${name}`);
    });
  } catch (e) {
    failure = `✗ ${at}: ${e.message}`;
    await page.screenshot({ path: path.join(OUT, 'shots', 'smoke_failed.png') }).catch(() => {});
  }
  await b.close();
  fs.writeFileSync(
    path.join(OUT, 'smoke.json'),
    JSON.stringify({ steps, failure, errs, missing: [...missing] }, null, 1)
  );
  if (failure) console.log(failure);
  errs.forEach(e => console.log(`✗ ${e.t}: ${e.m}${e.s ? '\n    ' + e.s : ''}`));
  missing.forEach(f => console.log('✗ missing file: ' + f));
  const ok = !failure && !errs.length && !missing.size;
  console.log(ok ? 'PASS' : 'FAIL');
  process.exit(ok ? 0 : 1);
})();
