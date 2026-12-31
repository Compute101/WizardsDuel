// The Counting House's sea chart: the coastlines of the world sketch (docs/world-map.html), as plain points
// for js/counting_house.js to draw sharp at any size. node tools/make_house_chart.js → js/house_chart.js
// Run it again if the sketch's coast changes.
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const R = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(R, 'docs/world-map.html'), 'utf8');
const src = html.slice(html.indexOf('  const OX = 300'), html.indexOf('  const onLand ='));
const box = {
  document: { getElementById: () => ({ getContext: () => ({}) }) },
  Path2D: class {
    moveTo() {}
    lineTo() {}
    closePath() {}
  }
};
// two fewer turns of roughening than the sketch: it's drawn much smaller
vm.runInNewContext(
  src.replace(/rough\(p, 5,/, 'rough(p, 3,') +
    '\n;out = { lands: landR, waters: WATERS, chan: CHANNEL, rough, blob, rng };',
  box
);
const { out } = box;
const near = ps => ps.map(p => p.map(Math.round));
const lands = out.lands.map(near).filter(p => {
  const xs = p.map(q => q[0]),
    ys = p.map(q => q[1]);
  return Math.max(...xs) > -430 && Math.min(...xs) < 3650 && Math.max(...ys) > 100 && Math.min(...ys) < 3150;
});
const waters = out.waters.map((w, i) =>
  near(out.rough(out.blob(...w.b, 14, out.rng(400 + i)), 2, 0.25, out.rng(450 + i)))
);
waters.push(near(out.rough(out.chan, 2, 0.12, out.rng(470))));
fs.writeFileSync(
  path.join(R, 'js/house_chart.js'),
  "// The coast for the Counting House's chart, made by tools/make_house_chart.js from docs/world-map.html\n" +
    '// prettier-ignore\nwindow.HOUSE_CHART = ' +
    JSON.stringify({ lands, waters }) +
    ';\n'
);
console.log(
  lands.map(l => l.length),
  waters.length,
  fs.statSync(path.join(R, 'js/house_chart.js')).size
);
