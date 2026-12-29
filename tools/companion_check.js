// Checks every companion's talk: what each one needs (js/explore_party.js, js/companion_talk.js, the voice
// sheet in docs/companions-design.md) and that the banter and interjection data is sound.
//   node tools/companion_check.js          problems, then a table of what each companion has
// Exits 1 if anything a companion must have is missing or a line is broken. Run it after adding a companion or
// writing new lines (docs/companions-design.md, "Adding a companion").
const fs = require('fs'),
  path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
global.window = {};
require(path.join(root, 'js/explore_party.js'));
require(path.join(root, 'js/companion_talk.js'));
const P = window.ExploreParty,
  T = window.CompanionTalk;

// who the game treats as a companion: COMPANIONS in js/explore.js, COMPS in js/front_lines.js
const block = (src, name) => {
  const i = src.indexOf('const ' + name + ' = {');
  if (i < 0) throw new Error(name + ' not found');
  let d = 0,
    j = src.indexOf('{', i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === '{') d++;
    else if (src[k] === '}' && !--d) return src.slice(j + 1, k);
  }
};
const keysOf = body => [...body.matchAll(/^\s{4}([a-z_]+):/gm)].map(m => m[1]);
const keys = [
  ...keysOf(block(read('js/explore.js'), 'COMPANIONS')),
  ...keysOf(block(read('js/front_lines.js'), 'COMPS'))
];

const errs = [],
  warns = [];
const err = m => errs.push(m),
  warn = m => warns.push(m);

// the places and people lines can point at
const maps = new Set(fs.readdirSync(path.join(root, 'maps')).map(f => f.replace(/\.json$/, '')));
const roles = new Set();
for (const f of fs.readdirSync(path.join(root, 'maps')))
  for (const m of read('maps/' + f).matchAll(/"role":\s*"([^"]+)"/g)) roles.add(m[1]);
const fl = read('js/front_lines.js');
const missions = new Set([...fl.matchAll(/^\s+id: '([a-z0-9_]+)',$/gm)].map(m => m[1]));
const topicOk = t => {
  if (t === 'quake') return true;
  const m = /^(brief|aside|after|choice):(.+)$/.exec(t);
  return !!(m && missions.has(m[2]));
};
const voice = (() => {
  const d = read('docs/companions-design.md'),
    i = d.indexOf('### Voice sheets');
  return i < 0 ? '' : d.slice(i, d.indexOf('\n### ', i + 5));
})();

// ── each companion ──
const rows = [];
for (const k of keys) {
  const L = P.LINES[k] || {};
  if (!L.wounded || !L.wounded.length) err(k + ': no LINES.' + k + '.wounded (js/explore_party.js)');
  if (!L.any || !L.any.length) err(k + ': no LINES.' + k + '.any (js/explore_party.js)');
  if (!(P.WAITING[k] || []).length) err(k + ': no WAITING.' + k + ' (js/explore_party.js)');
  if (!T.TASTES[k]) err(k + ': no TASTES.' + k + ' (js/companion_talk.js)');
  const R = T.REACT[k] || {};
  if (!R.up || !R.down) err(k + ': REACT.' + k + ' needs up and down lines (js/companion_talk.js)');
  for (const tag of Object.keys(T.TASTES[k] || {}))
    if (!R[tag] && !R[T.TASTES[k][tag] > 0 ? 'up' : 'down'])
      warn(k + ': taste ' + tag + ' has no reaction line');
  const G = T.GIFTS[k];
  if (!G || !G.likes || !G.likes.length || !G.thanks || !G.thanks.length)
    err(k + ': GIFTS.' + k + ' needs likes and thanks (js/companion_talk.js)');
  if (!T.LEAVE[k]) err(k + ': no LEAVE.' + k + ' (js/companion_talk.js)');
  if (!T.SULK[k]) warn(k + ': no SULK line of their own (uses SULK.any)');
  if (!T.BACK[k]) warn(k + ': no BACK line of their own (uses BACK.any)');
  if (!P.DEEDS[k]) warn(k + ': no DEEDS lines (no word on what you have done)');
  if (!voice.includes('`' + k + '`'))
    err(k + ': no voice sheet (docs/companions-design.md, `' + k + '` in it)');
  const banter = T.BANTER.filter(e => e.a === k || e.b === k),
    partners = new Set(banter.map(e => (e.a === k ? e.b : e.a))),
    ij = T.INTERJECT.filter(e => e.who === k);
  if (!banter.length) warn(k + ': no banter with anyone');
  if (!ij.length) warn(k + ': no interjections');
  rows.push([
    k,
    Object.keys(L).filter(x => x !== 'wounded').length,
    Object.keys(P.DEEDS[k] || {}).length,
    Object.keys(T.TASTES[k] || {}).length,
    banter.length + ' / ' + partners.size,
    ij.length
  ]);
}

// ── banter ──
for (const e of T.BANTER) {
  for (const w of [e.a, e.b])
    if (!keys.includes(w)) err('banter ' + e.a + '|' + e.b + ': ' + w + ' is not a companion');
  for (const [w, t] of e.lines) {
    if (![e.a, e.b, 'you'].includes(w)) err('banter ' + e.a + '|' + e.b + ': line by ' + w);
    if (!t || /[{}]/.test(t.replace(/\{(name|partner|me)\}/g, '')))
      err('banter ' + e.a + '|' + e.b + ': bad text ' + t);
  }
}

// ── interjections ──
const ids = new Set();
for (const e of T.INTERJECT) {
  const tag = 'interjection ' + e.id;
  if (!e.id) err('an interjection with no id');
  if (ids.has(e.id)) err(tag + ': id used twice');
  ids.add(e.id);
  if (!keys.includes(e.who)) err(tag + ': ' + e.who + ' is not a companion');
  const w = e.when || {};
  if (w.with && !keys.includes(w.with)) err(tag + ': with ' + w.with + ' is not a companion');
  const arrive = e.at.some(a => a.startsWith('arrive:'));
  for (const a of e.at) {
    if (a.startsWith('role:')) {
      if (!roles.has(a.slice(5))) warn(tag + ': no map has anyone with ' + a);
    } else if (a.startsWith('arrive:')) {
      if (!maps.has(a.slice(7))) err(tag + ': no map ' + a.slice(7));
    } else if (!topicOk(a)) warn(tag + ': topic ' + a + ' is not one the stories name');
  }
  for (const [s, t] of e.lines) {
    if (![e.who, 'them', 'you', w.with].includes(s)) err(tag + ': line by ' + s);
    if (s === 'them' && arrive) err(tag + ': an arrival has nobody to be "them"');
    if (!t || /[{}]/.test(t.replace(/\{(name|partner|me)\}/g, ''))) err(tag + ': bad text ' + t);
  }
}

if (errs.length) console.log('Problems:\n  ' + errs.join('\n  '));
if (warns.length) console.log('Worth a look:\n  ' + warns.join('\n  '));
console.log('\ncompanion       places  deeds  tastes  banter / with  interjections');
for (const r of rows)
  console.log(
    r[0].padEnd(16) +
      String(r[1]).padStart(6) +
      String(r[2]).padStart(7) +
      String(r[3]).padStart(8) +
      String(r[4]).padStart(15) +
      String(r[5]).padStart(15)
  );
console.log('\n' + T.INTERJECT.length + ' interjections, ' + T.BANTER.length + ' banter exchanges');
process.exit(errs.length ? 1 : 0);
