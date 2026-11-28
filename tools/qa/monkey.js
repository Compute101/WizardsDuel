// QA: monkey test. node tools/qa/monkey.js <forest|mine|sailing|winks|tabletop|explore|title> [steps] [desk|phone] [seed]
// Opens the screen and taps random visible, topmost buttons and canvas spots; reports errors with the last taps.
const { launch, boot, ROOT, OUT } = require('./serve');
const fs = require('fs');
const SCREENS = {
  forest: { open: () => Forest.open(), root: '#fr-screen, .fr-screen, #forest-screen' },
  mine: {
    open: () => {
      Mine.open();
      Mine._speed && Mine._speed(4);
    },
    root: '#mn-screen'
  },
  sailing: { open: () => Sailing.open(), root: '#sl-screen, .sl-screen, #sailing-screen' },
  winks: { open: () => WinksTable.open(), root: '#wk-screen' },
  tabletop: { open: () => TabletopUI.open(), root: '#tt-screen, #tabletop-screen, .tt-screen' },
  explore: { open: () => Explore.open({ random: true }), root: '#explore-screen' },
  title: { open: () => {}, root: 'body' }
};
const [name, steps, vp, seed] = [
  process.argv[2],
  +(process.argv[3] || 300),
  process.argv[4] || 'desk',
  +(process.argv[5] || 1)
];
let s = seed;
const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
(async () => {
  const viewport = vp === 'phone' ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const { b, page, errs, missing } = await launch({
    viewport,
    ctx: vp === 'phone' ? { hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : {}
  });
  await boot(page);
  const sc = SCREENS[name];
  const reopen = async () => {
    await page.evaluate(`(${sc.open.toString()})()`);
    await page.waitForTimeout(name === 'explore' ? 9000 : 2500);
  };
  await reopen();
  await page.screenshot({ path: `${OUT}/shots/m_${name}_${vp}_open.png` });
  const log = [];
  for (let i = 0; i < steps; i++) {
    const cands = await page.evaluate(sel => {
      const roots = [...document.querySelectorAll(sel)].filter(
        r => r.offsetParent || getComputedStyle(r).position === 'fixed'
      );
      const root = roots[0] || document.body;
      const els = [
        ...root.querySelectorAll(
          'button, [role=button], .card, a, canvas, [data-act], [data-i], select, input[type=range]'
        )
      ]
        .filter(e => {
          const r = e.getBoundingClientRect();
          if (
            r.width < 4 ||
            r.height < 4 ||
            r.bottom < 0 ||
            r.right < 0 ||
            r.top > innerHeight ||
            r.left > innerWidth
          )
            return false;
          if (e.disabled) return false;
          const t = (e.textContent || '').trim();
          if (/^(✕|×|Back|← Back|Quit|Close|Start over|Delete|🗑)/.test(t) && !/Back to/.test(t))
            return false;
          const cs = getComputedStyle(e);
          return cs.visibility !== 'hidden' && cs.pointerEvents !== 'none';
        })
        .filter(e => {
          const r = e.getBoundingClientRect();
          const cx = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)),
            cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2));
          const top = document.elementFromPoint(cx, cy);
          return top && (top === e || e.contains(top));
        })
        .map(e => {
          const r = e.getBoundingClientRect();
          return {
            tag: e.tagName,
            t: (e.textContent || e.id || e.className || '').toString().trim().slice(0, 30),
            x: r.left + r.width * (0.2 + Math.random() * 0.6),
            y: r.top + r.height * (0.2 + Math.random() * 0.6),
            canvas: e.tagName === 'CANVAS',
            w: r.width,
            h: r.height,
            l: r.left,
            tp: r.top
          };
        });
      return els;
    }, sc.root);
    if (!cands.length) {
      await page.waitForTimeout(500);
      continue;
    }
    const c = cands[Math.floor(rnd() * cands.length)];
    let x = c.x,
      y = c.y;
    if (c.canvas) {
      x = c.l + rnd() * c.w;
      y = c.tp + rnd() * c.h;
    }
    log.push(`${i} ${c.tag} ${c.t} @${Math.round(x)},${Math.round(y)}`);
    try {
      if (vp === 'phone') await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
      if (c.canvas && rnd() < 0.3) {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + (rnd() - 0.5) * 200, y + (rnd() - 0.5) * 200, { steps: 5 });
        await page.mouse.up();
      }
      if (rnd() < 0.1)
        await page.keyboard.press(['e', 'Escape', 'Enter', 'ArrowUp', ' ', 'i', 'm'][Math.floor(rnd() * 7)]);
    } catch (e) {}
    await page.waitForTimeout(150 + rnd() * 400);
    if (errs.length && !errs.at(-1).step) {
      errs.forEach(e => e.step == null && ((e.step = i), (e.after = log.slice(-4))));
      await page.screenshot({ path: `${OUT}/shots/m_${name}_${vp}_err${i}.png` });
    }
    // closed? reopen
    const vis = await page.evaluate(
      sel =>
        [...document.querySelectorAll(sel)].some(
          r =>
            r.offsetParent || (getComputedStyle(r).display !== 'none' && r.getBoundingClientRect().width > 0)
        ),
      sc.root
    );
    if (!vis && name !== 'title') {
      log.push('reopen');
      await reopen();
    }
  }
  await page.screenshot({ path: `${OUT}/shots/m_${name}_${vp}_end.png` });
  fs.writeFileSync(
    `${OUT}/monkey_${name}_${vp}_${seed}.json`,
    JSON.stringify({ errs, missing: [...missing], log }, null, 1)
  );
  console.error(name, vp, 'errs', errs.length, 'missing', missing.size);
  await b.close();
})();
