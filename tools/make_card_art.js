// The trading cards' picture sheets (js/cards.js), made from art the game already has, so a card costs only a
// line in cards.json and a small cell here:
//   node tools/make_card_art.js
// - sprites/cards/figures_<n>.webp: every card's figure, `per` cells a sheet, `cols` across, in cards.json's order,
//   fitted to a `cell`, feet on the bottom edge. A card with no sprite of its own is a person painted from the
//   hero figures (their `look` in js/explore_folk.js / js/explore_elfhome.js), painted here as the game does it.
// - sprites/cards/backs.webp: the battle paintings in `bgs`, cropped to a card's window.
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
    window.__save = cv => cv.toDataURL('image/webp', 0.82);
  }, C);
  const write = (name, url) => {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, name), buf);
    console.log(name, Math.round(buf.length / 1024) + ' KB');
  };
  fs.mkdirSync(OUT, { recursive: true });
  for (let s = 0; s * C.per < C.cards.length; s++)
    write(
      `figures_${s}.webp`,
      await page.evaluate(async s => {
        const C = window.__C,
          [w, h] = C.cell,
          list = C.cards.slice(s * C.per, (s + 1) * C.per),
          cv = document.createElement('canvas');
        cv.width = C.cols * w;
        cv.height = Math.ceil(C.per / C.cols) * h; // every sheet the same size, so one CSS rule fits them all
        const g = cv.getContext('2d');
        g.imageSmoothingQuality = 'high';
        for (let i = 0; i < list.length; i++) {
          const id = list[i][0];
          let src = list[i][4];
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
            dh = sh * k,
            cx = (i % C.cols) * w,
            cy = Math.floor(i / C.cols) * h;
          g.drawImage(t, x0, y0, sw, sh, cx + (w - dw) / 2, cy + h - dh - 3, dw, dh);
        }
        return window.__save(cv);
      }, s)
    );
  write(
    'backs.webp',
    await page.evaluate(async () => {
      const C = window.__C,
        [w, h] = C.bgCell,
        cv = document.createElement('canvas');
      cv.width = C.bgCols * w;
      cv.height = Math.ceil(C.bgs.length / C.bgCols) * h;
      const g = cv.getContext('2d');
      g.imageSmoothingQuality = 'high';
      for (let i = 0; i < C.bgs.length; i++) {
        const im = await window.__img('backgrounds/' + C.bgs[i] + '.jpg'),
          sh = im.naturalHeight,
          sw = (sh * w) / h;
        g.drawImage(
          im,
          (im.naturalWidth - sw) / 2,
          0,
          sw,
          sh,
          (i % C.bgCols) * w,
          Math.floor(i / C.bgCols) * h,
          w,
          h
        );
      }
      return window.__save(cv);
    })
  );
  await b.close();
})();
