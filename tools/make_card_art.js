// The trading cards' picture sheets (js/cards.js), made from art the game already has, so a card costs only a
// line in cards.json and a small cell here:
//   node tools/make_card_art.js
// - sprites/cards/<id>.webp: each card's figure, fitted to a `cell`, feet on the bottom edge (a file each, so only
//   the cards on the screen are downloaded). A card with no sprite of its own is a person painted from the hero
//   figures (their `look` in js/explore_folk.js / js/explore_elfhome.js), painted here as the game does it.
// - sprites/cards/shadows.webp: every card's shadow, small, `cols` across, for the ones you haven't got.
// - sprites/cards/bg/<name>.webp: the battle paintings in `bgs`, cropped to a card's window.
// Re-run after adding a card (always at the END of the list: the cell is the card's place in it) or changing art.
process.env.QA_OUT = process.env.QA_OUT || require('os').tmpdir();
const { launch } = require('./qa/serve');
const fs = require('fs'),
  path = require('path');
const ROOT = path.join(__dirname, '..'),
  OUT = path.join(ROOT, 'sprites', 'cards');
(async () => {
  const C = JSON.parse(fs.readFileSync(path.join(ROOT, 'cards.json'), 'utf8'));
  const { b, page } = await launch();
  await page.goto('http://wd.local/');
  await page.waitForFunction(() => window.ExploreHero && window.ExploreFolk && window.ExploreElfhome);
  await page.evaluate(C => {
    window.__C = C;
    window.__img = src =>
      new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => no(new Error('no picture ' + src.slice(0, 80)));
        i.src = src;
      });
    window.__save = cv => cv.toDataURL('image/webp', 0.7);
  }, C);
  const write = (name, url) => {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, name), buf);
    return buf.length;
  };
  fs.mkdirSync(path.join(OUT, 'bg'), { recursive: true });
  let total = 0;
  for (let i = 0; i < C.cards.length; i++)
    total += write(
      C.cards[i][0] + '.webp',
      await page.evaluate(async i => {
        const C = window.__C,
          [w, h] = C.cell,
          [id, , , , at] = C.cards[i],
          cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const g = cv.getContext('2d');
        g.imageSmoothingQuality = 'high';
        let src = at;
        if (src === 'look') {
          const P = ExploreFolk.FOLK[id] || ExploreElfhome.PEOPLE[id];
          src = (await ExploreHero.def(P.look)).sprite;
        }
        const im = await window.__img(src);
        // trim the empty edges, so every figure fills its card
        const t = document.createElement('canvas');
        t.width = im.naturalWidth;
        t.height = im.naturalHeight;
        const tg = t.getContext('2d', { willReadFrequently: true });
        tg.drawImage(im, 0, 0);
        const d = tg.getImageData(0, 0, t.width, t.height).data;
        let x0 = t.width,
          y0 = t.height,
          x1 = 0,
          y1 = 0;
        for (let y = 0; y < t.height; y++)
          for (let x = 0; x < t.width; x++)
            if (d[(y * t.width + x) * 4 + 3] > 24) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
        const sw = x1 - x0 + 1,
          sh = y1 - y0 + 1,
          k = Math.min((w - 6) / sw, (h - 6) / sh),
          dw = sw * k,
          dh = sh * k;
        g.drawImage(t, x0, y0, sw, sh, (w - dw) / 2, h - dh - 3, dw, dh);
        const S = (window.__shadows = window.__shadows || document.createElement('canvas')),
          [a, b] = C.shadow;
        if (!i) {
          S.width = C.cols * a;
          S.height = C.cols * b; // square, so one CSS rule fits it: room for cols x cols cards
        }
        S.getContext('2d').drawImage(cv, (i % C.cols) * a, Math.floor(i / C.cols) * b, a, b);
        return window.__save(cv);
      }, i)
    );
  total += write(
    'shadows.webp',
    await page.evaluate(() => {
      const g = window.__shadows.getContext('2d');
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#0b0914';
      g.fillRect(0, 0, 1e4, 1e4);
      return window.__save(window.__shadows);
    })
  );
  for (const bg of C.bgs)
    total += write(
      'bg/' + bg + '.webp',
      await page.evaluate(async bg => {
        const [w, h] = window.__C.bgCell,
          cv = document.createElement('canvas'),
          im = await window.__img('backgrounds/' + bg + '.jpg'),
          sh = im.naturalHeight,
          sw = (sh * w) / h;
        cv.width = w;
        cv.height = h;
        const g = cv.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, (im.naturalWidth - sw) / 2, 0, sw, sh, 0, 0, w, h);
        return window.__save(cv);
      }, bg)
    );
  console.log(Math.round(total / 1024) + ' KB in all');
  await b.close();
})();
