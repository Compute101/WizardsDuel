// QA harness: Chromium with the repo served by request interception (no web server), collecting page errors,
// console errors and missing files. Needs Playwright (preinstalled here; elsewhere NODE_PATH=$(npm root -g)).
const { chromium } = require('playwright');
const fs = require('fs'),
  path = require('path');
const ROOT = path.join(__dirname, '..', '..');
// Results go to QA_OUT (default qa_out/ in the current directory)
const OUT = process.env.QA_OUT || 'qa_out';
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
const TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.mp3': 'audio/mpeg',
  '.mid': 'audio/midi',
  '.md': 'text/markdown',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};
async function launch(opts = {}) {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({
    viewport: opts.viewport || { width: 1280, height: 800 },
    ...(opts.ctx || {})
  });
  const errs = [],
    missing = new Set(),
    asked = new Set(); // art still to come: the game only asked if it's there (Placeholders.probe, a HEAD request)
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'wd.local')
      return u.hostname.includes('fonts.') ? r.fulfill({ status: 200, body: '' }) : r.abort();
    let p = decodeURIComponent(u.pathname);
    if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      (r.request().method() === 'HEAD' ? asked : missing).add(p);
      return r.fulfill({ status: 404, body: '' });
    }
    r.fulfill({
      status: 200,
      contentType: TYPES[path.extname(f)] || 'application/octet-stream',
      body: fs.readFileSync(f)
    });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e =>
    errs.push({ t: 'pageerror', m: e.message, s: (e.stack || '').split('\n').slice(0, 4).join(' | ') })
  );
  page.on('console', m => {
    const at = (m.location() || {}).url || '';
    if (
      /status of 404/.test(m.text()) &&
      at.startsWith('http') &&
      asked.has(decodeURIComponent(new URL(at).pathname))
    )
      return;
    if (m.type() === 'error') errs.push({ t: 'console', m: m.text().slice(0, 400) });
  });
  return { b, ctx, page, errs, missing, asked };
}
async function boot(page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('wd-profiles', localStorage.getItem('wd-profiles') || '');
    } catch (e) {}
  });
  await page.goto('http://wd.local/');
  await page.waitForFunction(() => window.Explore && window.startExploreBattle, null, { timeout: 30000 });
}
module.exports = { launch, boot, ROOT, OUT };
