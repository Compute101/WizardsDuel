// QA: the casting minigames' soundscapes (js/cast_sounds.js). node tools/qa/cast_sounds.js [secs]
// Renders each element offline and prints its loudness (RMS dBFS over the whole render, the loudest
// half-second, and the peak), so the elements can be kept level with each other and nothing clips.
const { launch, boot } = require('./serve');
const SECS = +process.argv[2] || 12;
(async () => {
  const { b, page, errs } = await launch();
  await boot(page);
  const rows = await page.evaluate(async secs => {
    const out = [];
    for (const el of CastSounds.elements) {
      const buf = await CastSounds._render(el, secs);
      const L = buf.getChannelData(0),
        Rr = buf.getChannelData(1),
        win = Math.floor(buf.sampleRate / 2);
      let sum = 0,
        peak = 0,
        wsum = 0,
        loud = 0;
      for (let i = 0; i < L.length; i++) {
        const s = (L[i] * L[i] + Rr[i] * Rr[i]) / 2;
        sum += s;
        wsum += s;
        peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i]));
        if (i % win === win - 1) {
          loud = Math.max(loud, wsum / win);
          wsum = 0;
        }
      }
      const db = x => +(10 * Math.log10(x)).toFixed(1);
      out.push({ el, rms: db(sum / L.length), loudest: db(loud), peak: +(20 * Math.log10(peak)).toFixed(1) });
    }
    return out;
  }, SECS);
  console.table(rows);
  console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3)));
  await b.close();
})();
